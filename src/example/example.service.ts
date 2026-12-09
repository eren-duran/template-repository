import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreateExampleDto } from './dto/create-example.dto';

export interface Example {
  id: string;
  name: string;
}

@Injectable()
export class ExampleService {
  private readonly items: Example[] = [];

  create(dto: CreateExampleDto): Example {
    const item: Example = { id: randomUUID(), name: dto.name };
    this.items.push(item);
    return item;
  }

  findAll(): Example[] {
    return this.items;
  }

  findOne(id: string): Example {
    const item = this.items.find((entry) => entry.id === id);
    if (!item) {
      throw new NotFoundException(`Example ${id} was not found`);
    }
    return item;
  }
}
