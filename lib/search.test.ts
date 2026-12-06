import {describe,expect,it} from "vitest";
import {search} from "./search";
import type {Listing} from "./types";
const sample:Listing[]=[
{id:"a",category:"stays",title:"City apartment",location:"Lagos",type:"Apartment",description:"",price:100000,unit:"night",capacity:2,bedrooms:1,features:[],images:[],status:"demo"},
{id:"b",category:"stays",title:"Family villa",location:"Lagos",type:"Villa",description:"",price:125000,unit:"night",capacity:6,bedrooms:3,features:[],images:[],status:"demo"},
{id:"c",category:"mobility",title:"Sedan",location:"Lagos",type:"Sedan",description:"",price:80000,unit:"day",capacity:3,features:[],images:[],status:"demo"},
{id:"d",category:"stays",title:"Hidden apartment",location:"Lagos",type:"Apartment",description:"",price:90000,unit:"night",capacity:2,bedrooms:1,features:[],images:[],status:"unavailable"}];
describe("listing search",()=>{
 it("filters by destination, guest count and type",()=>expect(search(sample,{category:"stays",destination:"Lagos",guests:4,type:"villa"}).matches.map(x=>x.id)).toEqual(["b"]));
 it("separates budget matches and near-budget alternatives",()=>{const r=search(sample,{category:"stays",budget:100000});expect(r.matches.map(x=>x.id)).toEqual(["a"]);expect(r.alternatives.map(x=>x.id)).toEqual(["b"]);});
 it("excludes unavailable inventory",()=>expect(search(sample,{category:"stays"}).matches.some(x=>x.id==="d")).toBe(false));
});
