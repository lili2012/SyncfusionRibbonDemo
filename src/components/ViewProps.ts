import { type SGDb, type SGBlock } from "sgcad"

export interface ViewProps {
  db: SGDb,
  block: SGBlock,
  isModel: boolean,
  backgroundColor: string
}