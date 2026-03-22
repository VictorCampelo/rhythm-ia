import { NextRequest } from 'next/server';

type AnyDocument = Record<string, any>;
type Filter = Record<string, any>;

function matchesFilter(document: AnyDocument, filter: Filter = {}) {
  return Object.entries(filter).every(([key, value]) => {
    if (key === '$or' && Array.isArray(value)) {
      return value.some(option => matchesFilter(document, option));
    }

    if (value && typeof value === 'object' && !Array.isArray(value)) {
      if ('$ne' in value) {
        return document[key] !== value.$ne;
      }
    }

    return document[key] === value;
  });
}

export class InMemoryCollection<T extends AnyDocument> {
  private documents: T[];
  private nextId = 1;

  constructor(initialDocuments: T[] = []) {
    this.documents = [...initialDocuments];
  }

  reset(initialDocuments: T[] = []) {
    this.documents = [...initialDocuments];
    this.nextId = 1;
  }

  async createIndex() {
    return 'ok';
  }

  async countDocuments(filter: Filter = {}) {
    return this.documents.filter(document => matchesFilter(document, filter))
      .length;
  }

  find(filter: Filter = {}) {
    let results = this.documents.filter(document =>
      matchesFilter(document, filter)
    );

    return {
      sort: (sortDefinition: Record<string, 1 | -1>) => {
        const [[sortKey, direction]] = Object.entries(sortDefinition);
        results = [...results].sort((left, right) => {
          if (left[sortKey] === right[sortKey]) {
            return 0;
          }

          return left[sortKey] > right[sortKey] ? direction : -direction;
        });

        return {
          toArray: async () => [...results],
        };
      },
      toArray: async () => [...results],
    };
  }

  async findOne(filter: Filter = {}) {
    return (
      this.documents.find(document => matchesFilter(document, filter)) ?? null
    );
  }

  async insertOne(document: T) {
    const insertableDocument = {
      ...document,
      _id: document._id ?? `mock-${this.nextId++}`,
    };

    this.documents.push(insertableDocument as T);
    return { insertedId: insertableDocument._id };
  }

  async insertMany(documents: T[]) {
    for (const document of documents) {
      await this.insertOne(document);
    }

    return { insertedCount: documents.length };
  }

  async updateOne(filter: Filter, update: { $set?: Partial<T> }) {
    const document = await this.findOne(filter);
    if (!document) {
      return { matchedCount: 0, modifiedCount: 0 };
    }

    Object.assign(document, update.$set ?? {});
    return { matchedCount: 1, modifiedCount: 1 };
  }

  async deleteOne(filter: Filter) {
    const index = this.documents.findIndex(document =>
      matchesFilter(document, filter)
    );

    if (index === -1) {
      return { deletedCount: 0 };
    }

    this.documents.splice(index, 1);
    return { deletedCount: 1 };
  }
}

export function createRequest(
  path: string,
  init: {
    method?: string;
    body?: unknown;
  } = {}
) {
  return {
    url: `http://localhost${path}`,
    method: init.method ?? 'GET',
    json: async () => {
      if (init.body === undefined) {
        throw new Error('No JSON body provided');
      }

      return init.body;
    },
  } as unknown as NextRequest;
}

export async function readJsonResponse(response: Response) {
  return response.json();
}
