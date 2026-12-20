import { PersonModel } from "../models/personal.model.js";
import { UserModel } from "../models/user.model.js";


export const createSelfPerson = async (req, res) => {
  try {
    if (!req.user.treeId) {
      return res.status(400).json({ message: "you should join family tree or create" });
    }
    if (req.user.personId) {
      return res.status(400).json({ message: "Та өөрийн мэдээллийг аль хэдийн оруулсан байна" });
    }

    const { fullName, gender, birthYear, contact } = req.body;
    if (!fullName) {
      return res.status(400).json({ message: "your name" });
    }

    const person = await PersonModel.create({
      treeId: req.user.treeId,
      fullName,
      gender: gender || "other",
      birthYear: birthYear || null,
      contact: contact || {},
      createdBy: req.user._id,
      userId: req.user._id,
    });

    await UserModel.findByIdAndUpdate(req.user._id, {
      personId: person._id,
    });

    return res.status(201).json(person);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};


export const addRelative = async (req, res) => {
  try {
    if (!req.user.treeId) {
      return res.status(400).json({ message: "Эхлээд ургийн модонд нэгдэнэ үү" });
    }
    if (req.user.role !== "admin" && !req.user.canEdit) {
  return res.status(403).json({ message: "Танд хамаатан нэмэх эрх байхгүй байна" });
}

    const { targetPersonId, relationType, fullName, gender, birthYear, contact } = req.body;
    if (!targetPersonId || !relationType || !fullName) {
      return res.status(400).json({ message: "Мэдээлэл дутуу байна" });
    }

    const targetPerson = await PersonModel.findOne({
      _id: targetPersonId,
      treeId: req.user.treeId,
    });
    if (!targetPerson) {
      return res.status(404).json({ message: "Холбох хүн олдсонгүй" });
    }

    if (!["parent","child","sibling"].includes(relationType) || (relationType==="sibling" && !targetPerson.parents.length)) {
      return res.status(400).json({message:"Add a parent before adding siblings."});
    }
    const newPerson = await PersonModel.create({
      treeId: req.user.treeId,
      fullName,
      gender: gender || "other",
      birthYear: birthYear || null,
      contact: contact || {},
      createdBy: req.user._id,
    });

    if (relationType === "parent") {
      
      newPerson.children.push(targetPerson._id);
      targetPerson.parents.push(newPerson._id);
      await newPerson.save();
      await targetPerson.save();
    } else if (relationType === "child") {
      
      newPerson.parents.push(targetPerson._id);
      targetPerson.children.push(newPerson._id);
      await newPerson.save();
      await targetPerson.save();
    } else if (relationType === "sibling") {
    
      if (targetPerson.parents.length === 0) {
        return res.status(400).json({
          message: "Ах эгч дүү нэмэхийн тулд эхлээд дор хаяж нэг эцэг эхийг оруулсан байх шаардлагатай",
        });
      }
      newPerson.parents = [...targetPerson.parents];
      await newPerson.save();

      await PersonModel.updateMany(
        { _id: { $in: targetPerson.parents } },
        { $addToSet: { children: newPerson._id } }
      );
    } else {
      return res.status(400).json({ message: "relationType нь parent, child эсвэл sibling байна" });
    }

    return res.status(200).json(newPerson);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

export const getTreePeople = async (req, res) => {
  try {
    if (!req.user.treeId) {
      return res.status(400).json({ message: "Та ургийн модонд нэгдээгүй байна" });
    }
    const people = await PersonModel.find({ treeId: req.user.treeId }).lean();
    const isAdmin = req.user.role === "admin";

    // Approved cross-tree links: only the linked user's own record (name, year), never their tree.
    const linkedIds = people.filter((p) => p.userId).flatMap((p) => p.linkedPersons || []);
    const linked = linkedIds.length
      ? await PersonModel.find({ _id: { $in: linkedIds }, userId: { $ne: null } })
          .select("fullName birthYear gender").lean()
      : [];
    const linkedById = new Map(linked.map((l) => [String(l._id), l]));
    for (const person of people) {
      person.linkedSiblings = person.userId
        ? (person.linkedPersons || []).map((id) => linkedById.get(String(id))).filter(Boolean)
        : [];
    }

    const filteredPeople = people.map((person) => {
      const visibility = person.contact?.visibility || "tree_members";
      const isOwner = person.userId?.toString() === req.user._id.toString();

      if (isOwner || visibility === "tree_members" || (visibility === "admin_only" && isAdmin)) {
        return person;
      }
      return {
        ...person,
        contact: { visibility },
      };
    });

    return res.status(200).json(filteredPeople);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
  if (req.user.role !== "admin" && !req.user.canEdit) {
  return res.status(400).json({ message: "Танд хамаатан нэмэх эрх байхгүй байна" });
}
};

export const updatePerson = async (req, res) => {
  try {
    const { personId } = req.params;
    const person = await PersonModel.findOne({
      _id: personId,
      treeId: req.user.treeId,
    });

    if (!person) {
      return res.status(400).json({ message: "Хүн олдсонгүй" });
    }

    const isOwner = person.userId?.toString() === req.user._id.toString();
    const hasEditAccess = req.user.role === "admin" || req.user.canEdit;

    if (!isOwner && !hasEditAccess) {
      return res.status(400).json({ message: "Танд энэ мэдээллийг засах эрх байхгүй" });
    }

    const { fullName, gender, birthYear, contact } = req.body;
    if (fullName !== undefined) person.fullName = fullName;
    if (gender !== undefined) person.gender = gender;
    if (birthYear !== undefined) person.birthYear = birthYear;
    if (contact !== undefined) {
      person.contact = { ...person.contact.toObject(), ...contact };
    }

    await person.save();
    return res.status(200).json(person);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};
// The initial form submits the entire household in one request.
export async function createHousehold(req,res){
  const {treeId,role}=req.user;
  if(!treeId || role!=="admin")return res.sendStatus(403);
  if(await PersonModel.exists({treeId}))return res.status(409).json({message:"Select an existing person first."});
  const {self,father,mother,paternalGrandfather,paternalGrandmother,maternalGrandfather,maternalGrandmother,siblings=[]}=req.body;
  if(!self || !Array.isArray(siblings) || (!father && (paternalGrandfather||paternalGrandmother)) ||
     (!mother && (maternalGrandfather||maternalGrandmother)) || (siblings.length && !father && !mother))
    return res.status(400).json({message:"Add the corresponding parent before grandparents or siblings."});
  const people=[];
  function add(data,gender,children=[]){
    if(!data)return;
    const p=new PersonModel({treeId,createdBy:req.user._id,fullName:data.fullName,
      birthYear:data.birthYear,gender:gender||data.gender||"other"});
    for(const child of children){child.parents.push(p._id);p.children.push(child._id)}
    people.push(p);
    return p;
  }
  try{
    const me=add(self);
    me.userId=req.user._id;
    const children=[me,...siblings.map(s=>add(s))];
    const dad=add(father,"male",children),mom=add(mother,"female",children);
    add(paternalGrandfather,"male",[dad]);add(paternalGrandmother,"female",[dad]);
    add(maternalGrandfather,"male",[mom]);add(maternalGrandmother,"female",[mom]);
    await PersonModel.insertMany(people);
    await UserModel.updateOne({_id:req.user._id},{personId:me._id});
    res.status(201).json(people);
  }catch{res.status(400).json({message:"Check the names and years in the form."})}
}
