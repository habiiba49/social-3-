import { injectable } from "tsyringe";
import { AbstractRepository } from "../../../db/models/apstracted.repository";
import { IBlockList } from "../interface/block-list.interface";
import { BlockList as BlockListModel } from "../model/block-list.model";

@injectable()
export class BlockList extends AbstractRepository<IBlockList> {
    constructor() {
        super(BlockListModel);
    }
}
