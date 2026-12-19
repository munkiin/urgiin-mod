import {useState} from "react";
import {personService} from "../../services/person.service";
import type {Person} from "../../types/person.type";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";

export function RelativeForm({person,onSuccess}:{person?:Person;onSuccess:()=>Promise<void>}){
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  if(!person)return <p className="bg-white p-5 rounded-2xl">Select someone in the tree to add a relative.</p>;
  return <form className="bg-white p-5 space-y-4 rounded-2xl border" onSubmit={async e=>{
    e.preventDefault();
    const form=e.currentTarget,data=Object.fromEntries(new FormData(form));
    setBusy(true);setError("");
    try{
      await personService.addRelative({...data,targetPersonId:person._id,birthYear:Number(data.birthYear)||null});
      form.reset();await onSuccess();
    }catch(err){setError(err instanceof Error?err.message:"Unable to add relative")}
    finally{setBusy(false)}
  }}>
    <h2 className="font-bold">Add a relative for {person.fullName}</h2>
    <select name="relationType" aria-label="Relationship" className="border rounded p-2 w-full">
      <option value="child">Child</option><option value="parent">Parent</option>
      <option value="sibling" disabled={!person.parents.length}>Sibling (requires a parent)</option>
    </select>
    <Input name="fullName" placeholder="Full name" required pattern=".*\S.*"/>
    <Input name="birthYear" type="number" min="1" max={new Date().getFullYear()} placeholder="Birth year"/>
    <select name="gender" aria-label="Gender" className="border rounded p-2 w-full">
      <option value="other">Unspecified</option><option value="female">Female</option><option value="male">Male</option>
    </select>
    {error && <p role="alert">{error}</p>}
    <Button disabled={busy} type="submit">Add relative</Button>
  </form>
}
