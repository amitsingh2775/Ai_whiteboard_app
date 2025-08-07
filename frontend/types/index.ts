export interface LatexData {
  expr: string;
  x: number;
  y: number;
}

export interface APIResponse {
  expr: string;
  result: string;
  assign: boolean;
}
