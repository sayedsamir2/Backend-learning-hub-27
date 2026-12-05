//1
type itemId= number | string ;
type ItemCategory =  "electronics"| "books" | "personal"; 
enum ItemStatus { Lost = "Lost", Found = "Found", Returned = "Returned" } ;

let Id: itemId = 200;
Id = "200";
let category: ItemCategory ="books";
let stats = ItemStatus.Lost ;

//2
interface LostItem{
    id:itemId ;
    name:string;
    category:ItemCategory;
    status:ItemStatus;
    description?:string[];
    readonly reportedAt:string;
    // wrapInResponse<T>():{success:boolean,data:string};
}

let item_1:LostItem={
    id: 1,
    name:"motivation",
    category:"personal",
    status:ItemStatus.Lost,
    description:["amazing"],
    reportedAt:"29/12/2019",
}

let item_2:LostItem={
    id: 2,
    name:"happiness",
    category:"personal",
    status:ItemStatus.Lost,
    reportedAt:"29/12/2007",
}

//3
function reportItem(
    id:itemId ,
    name:string,
    category:ItemCategory,
    status:ItemStatus=ItemStatus.Lost
):LostItem {
    let item: Partial<LostItem> = { id, name, category, status };
    return item as LostItem;
}

function findItem(items:LostItem[],id:itemId ):LostItem|undefined{
    return items.find((i)=>i.id===id);
}

//4
let reportedItems:LostItem[] = [item_1,item_2];
let _location:[building:string ,room:number]; 
let itemLocation:[string,number] = ["Alex:ICPC",1];

//5
function reportById(id: itemId): string {
  if (typeof id === "number") {
    return id.toString() ;
  }
  return id;
}

//6
function wrapInResponse <T>(data:T){
    return {
        success:Boolean,
        data,
    }
}

//7
function updateItem(item: LostItem, updates: Partial<LostItem>):LostItem {
  return {
    id:updates.id !== undefined? updates.id : item.id,
    name:updates.name !== undefined? updates.name : item.name,
    status:updates.status !== undefined? updates.status : item.status,
    category:updates.category !== undefined? updates.category : item.category,
    reportedAt:item.reportedAt, 
  };
}

//8
class RescueTeam{
    private Items:LostItem[] = [];
    
    add(item:LostItem):void{
        this.Items.push(item);
    }
    display():void{
        console.log(`Rescue Team: ${this.name}`);
        console.log(`Reported Items:`);
        this.Items.forEach((item) => {
            console.log(`- ${item.name} (ID: ${item.id}, Status: ${ItemStatus[item.status]})`);
        });
    }
    constructor(public readonly name:string){};
}

//bonus
let externalData:unknown;
function typeGuard(data:unknown):boolean{
    if(
        data &&
        typeof data === "object" && data !== null && 
        "id" in data && (typeof data.id === "number" || typeof data.id === "string") && 
        "name" in data && typeof data.name === "string" && 
        "category" in data && typeof data.category === "string" && 
        "status" in data && typeof data.status === "number" && 
        "reportedAt" in data && typeof data.reportedAt === "string"
    ){
        return true;
    }
    return false;
}
