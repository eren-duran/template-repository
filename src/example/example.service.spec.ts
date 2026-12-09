import { NotFoundException } from '@nestjs/common';
import { ExampleService } from './example.service';

describe('ExampleService', () => {
  let service: ExampleService;

  beforeEach(() => {
    service = new ExampleService();
  });

  it('creates an item and returns it from the list', () => {
    const created = service.create({ name: 'first' });

    expect(created.name).toBe('first');
    expect(service.findAll()).toEqual([created]);
    expect(service.findOne(created.id)).toEqual(created);
  });

  it('throws when the id does not exist', () => {
    expect(() => service.findOne('missing')).toThrow(NotFoundException);
  });
});
