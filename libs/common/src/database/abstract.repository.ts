import { Model, QueryFilter, UpdateQuery } from "mongoose";
import { AbstractDocument } from "./abstract.schema";
import { InternalServerErrorException, Logger, NotFoundException } from "@nestjs/common";

export abstract class AbstractRepository<TDocument extends AbstractDocument> {
    protected abstract readonly logger: Logger;

    constructor(protected readonly model: Model<TDocument>) { }

    async create(document: Omit<TDocument, '_id'>): Promise<TDocument> {
        const createdDocument = new this.model({
            ...document,
        });
        return (await createdDocument.save()).toJSON() as TDocument;
    }

    async findOne(queryFilter: QueryFilter<TDocument>): Promise<TDocument> {
        const document = await this.model.findOne(queryFilter, {}, { lean: true });

        if (!document) {
            this.logger.warn('Document not found with filter', queryFilter);
            throw new InternalServerErrorException('Document not found');
        }

        return document;
    }

    async findOneAndUpdate(queryFilter: QueryFilter<TDocument>, update: UpdateQuery<TDocument>): Promise<TDocument> {
        const document = await this.model.findOneAndUpdate(queryFilter, update, { lean: true, returnDocument: 'after' });

        if (!document) {
            this.logger.warn('Document not found with filter and update', queryFilter, update);
            throw new InternalServerErrorException('Failed to find one and update document');
        }

        return document;
    }

    async find(queryFilter: QueryFilter<TDocument>): Promise<TDocument[]> {
        return await this.model.find(queryFilter, {}, { lean: true });
    }

    async findOneAndDelete(queryFilter: QueryFilter<TDocument>): Promise<TDocument> {
        const document = await this.model.findOneAndDelete(queryFilter, { lean: true });

        if (!document) {
            this.logger.warn('Document not found with filter and delete', queryFilter);
            throw new InternalServerErrorException('Failed to find one and delete document');
        }

        return document;
    }
}