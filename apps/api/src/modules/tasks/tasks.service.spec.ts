import { NotFoundException } from '@nestjs/common';
import { MemoryTaskRepository } from './memory-task.repository';
import { TasksService } from './tasks.service';

describe('TasksService', () => {
  let service: TasksService;

  beforeEach(() => {
    service = new TasksService(new MemoryTaskRepository());
  });

  it('creates, finds, filters by folder, updates, and deletes a task', async () => {
    const created = await service.create({
      title: 'Check health endpoint',
      folder: 'Ops',
      priority: 'P1',
    });

    expect(created.id).toBeDefined();
    expect(created.title).toBe('Check health endpoint');

    const byId = await service.findById(created.id);
    expect(byId.id).toBe(created.id);

    await service.create({
      title: 'Read docs',
      folder: 'Notes',
      priority: 'P2',
    });

    const opsTasks = await service.findAll('Ops');
    expect(opsTasks).toHaveLength(1);
    expect(opsTasks[0].title).toBe('Check health endpoint');

    const updated = await service.update(created.id, { status: 'done' });
    expect(updated.status).toBe('done');

    const deleted = await service.remove(created.id);
    expect(deleted).toEqual({ deleted: true });

    await expect(service.findById(created.id)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('throws NotFoundException for missing tasks on update and remove', async () => {
    await expect(
      service.update('missing', { title: 'Nope' }),
    ).rejects.toThrow(NotFoundException);
    await expect(service.remove('missing')).rejects.toThrow(NotFoundException);
  });
});
