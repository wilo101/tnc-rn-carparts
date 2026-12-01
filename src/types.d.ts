declare module '*.png';
declare module '*.jpg';
declare module 'node:sqlite' {
  export class DatabaseSync {
    constructor(path: string);
    prepare(sql: string): {run(...p: any[]): any; all(...p: any[]): any[]};
    exec(sql: string): void;
  }
}
