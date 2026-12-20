import {useLanguage} from "@/app/language";
import {useState} from "react";
import {personService} from "../../services/person.service";
import type {Person} from "../../types/person.type";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";

export function RelativeForm({person,onSuccess}:{person?:Person;onSuccess:()=>Promise<void>}){
  const {t}=useLanguage();
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  if(!person)return <p className="bg-white p-5 rounded-2xl">{t("Select someone in the tree to add a relative.")}</p>;
  return <form className="bg-white p-5 space-y-4 rounded-2xl border" onSubmit={async e=>{
    e.preventDefault();
    const form=e.currentTarget,data=Object.fromEntries(new FormData(form));
    setBusy(true);setError("");
    try{
      await personService.addRelative({...data,targetPersonId:person._id,birthYear:Number(data.birthYear)||null});
      form.reset();await onSuccess();
    }catch(err){setError(err instanceof Error?err.message:t("Unable to add relative"))}
    finally{setBusy(false)}
  }}>
    <h2 className="font-bold">{t("Add relative")} · {person.fullName}</h2>
    <select name="relationType" aria-label={t("Relationship")} className="border rounded p-2 w-full">
      <option value="child">{t("Child")}</option><option value="parent">{t("Parent")}</option>
      <option value="sibling" disabled={!person.parents.length}>{t("Sibling (requires a parent)")}</option>
    </select>
    <Input name="fullName" placeholder={t("Full name")} required pattern=".*\S.*"/>
    <Input name="birthYear" type="number" min="1" max={new Date().getFullYear()} placeholder={t("Birth year")}/>
    <select name="gender" aria-label={t("Gender")} className="border rounded p-2 w-full">
      <option value="other">{t("Unspecified")}</option><option value="female">{t("Female")}</option><option value="male">{t("Male")}</option>
    </select>
    {error && <p role="alert">{t(error)}</p>}
    <Button disabled={busy} type="submit">{t("Add relative")}</Button>
  </form>
}
