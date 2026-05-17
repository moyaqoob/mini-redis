import bun from "bun"
import net from "net"
import readline from "readline"
import { RESPEncoder } from "./src/resp";

class Redis{
  store:Map<string,string>;
  port:number;
  host:string
  constructor(){
    this.store = new Map()
    this.port =6379;
    this.host = "127.0.0.1";
  }
  createClient(){
    const server = net.createServer((socket) => {
      console.log("Client connected");

      socket.on("data", (data) => {
        const input = data.toString().trim()
        console.log("input",input)


        const [command,key,value]:string[]|undefined = input.split(" ")
        console.log("command",command,key,value)
        if(command=="SET"){
          this.store.set(key!,value!);
        }else if(command=="GET"){
          socket.write((this.store.get(key!)||"null")+"\n")
        }
      })

      socket.on("end", () => {
        console.log("Client disconnected")
      })
    })

    server.listen(6379, "0.0.0.0", () => {
      console.log("TCP server running on port 6379");
    })
  }
}


const client= net.createConnection({
  port:6379
})

const rl = readline.createInterface({input:process.stdin})

client.on("connect",()=>{
    rl.on("line",(input)=>{
      const parts = input.trim().split(" ")
        const encode = RESPEncoder.encode(parts)
        console.log("encode",encode)
        client.write(encode+"/r/n")
        if(input=="EXIT") client.end()
    })

})

client.on("data",(data)=>{
  process.stdout.write(data)
  console.log(data.toString())
})

client.on("error",(err)=>{
  console.log("err",err)
})



