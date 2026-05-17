import { encode } from "punycode";
interface RedisCommand{
  command:string|undefined;
  key:string|undefined;
  value:string|undefined;
}

export class RESPEncoder {
  static encode(command:string[]) {
    if (!Array.isArray(command)) {
      throw new Error('Command must be an array');
    }
    console.log("command",command.length,command)
    let output = `*${command.length}\r\n`;

    for (const arg of command) {
      const str = String(arg);
      console.log("str",Buffer.byteLength(str),str,command.length)
      output += `$${Buffer.byteLength(str)}\r\n`;
      output += `${str}\r\n`;
    }

    return output;
  }
}

export class RESPDecoder {
  public offset:number;
  public input:string;
  constructor(private raw:string  | Buffer
  ) {
    this.input = Buffer.isBuffer(raw) ? raw.toString("utf-8") : raw;
    this.offset = 0;
  }

  decode():RedisCommand{
    const prefix = this.input[this.offset++];

    if (prefix !== '*') {
      throw new Error('Expected RESP Array');
    }

    const count = parseInt(this.readLine(), 10);

    const result:string[] = [];

    for (let i = 0; i < count; i++) {
      result.push(this.parseBulkString());
    }
    console.log("result",result.length,count,result,prefix)
    if(result.length<3){
      throw new Error("Invalid Redis Command");
    }
    const [command,key,value] = result;
    return{
      command,
      key,
      value
    }
  }

  parseBulkString() {
    const prefix = this.input[this.offset++];

    if (prefix !== '$') {
      throw new Error('Expected Bulk String');
    }

    const length = parseInt(this.readLine(), 10);

    const value = this.input.slice(
      this.offset,
      this.offset + length
    );

    this.offset += length + 2;

    return value;
  }

  readLine() {
    const end = this.input.indexOf('\r\n', this.offset);

    const line = this.input.slice(
      this.offset,
      end
    );

    this.offset = end + 2;

    return line;
  }
}

const encoded  = RESPEncoder.encode([
  'SET',
  '1',
  'great'
])



