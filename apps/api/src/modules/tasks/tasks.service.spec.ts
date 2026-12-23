import { BadRequestException, NotFoundException } from '@nestjs/common';
import { MemoryTaskRepository } from './memory-task.repository';
import { TasksService } from './tasks.service';

describe('TasksService', () => {
  it('creates, finds, filters by folder and state, updates, and removes tasks', async () => {
    const service = new TasksService(new MemoryTaskRepository());
    const task = await service.create({
      title: 'Write docs',
      folder: 'Work',
      priority: 'P1',
    });

    expect(task.status).toBe('open');
    expect(task.folder).toBe('Work');
    expect(await service.findAll('Work')).toHaveLength(1);
    expect(await service.findAll('Personal')).toHaveLength(0);
    expect(await service.findAll(undefined, 'open')).toHaveLength(1);
    expect(await service.findAll(undefined, 'done')).toHaveLength(0);

    const updated = await service.update(task.id, { status: 'done' });
    expect(updated.status).toBe('done');

    expect(await service.remove(task.id)).toEqual({ deleted: true });
    await expect(service.findById(task.id)).rejects.toThrow(NotFoundException);
  });

  it('rejects empty title and defaults folder to Inbox', async () => {
    const service = new TasksService(new MemoryTaskRepository());
    await expect(service.create({ title: '   ' })).rejects.toThrow(
      BadRequestException,
    );
    const created = await service.create({ title: 'Quick capture' });
    expect(created.folder).toBe('Inbox');
  });

  it('is idempotent when id is provided', async () => {
    const service = new TasksService(new MemoryTaskRepository());
    const first = await service.create({ id: 'task-1', title: 'Original' });
    const second = await service.create({ id: 'task-1', title: 'Duplicate' });
    expect(second.id).toBe(first.id);
    expect(second.title).toBe('Original');
    expect(await service.findAll()).toHaveLength(1);
  });

  it('sorts by priority, due date, then weight and skips for findNext', async () => {
    const service = new TasksService(new MemoryTaskRepository());
    await service.create({ title: 'Low', priority: 'P3', weight: 10 });
    const p1Late = await service.create({
      title: 'P1 late',
      priority: 'P1',
      due: '2026-12-30',
    });
    const p1Soon = await service.create({
      title: 'P1 soon',
      priority: 'P1',
      due: '2026-12-23',
    });

    const list = await service.findAll(undefined, 'open');
    expect(list.map((t) => t.title)).toEqual(['P1 soon', 'P1 late', 'Low']);
    expect((await service.findNext())?.id).toBe(p1Soon.id);

    const skipped = await service.act(p1Soon.id, 'skip');
    expect(skipped.moved).toBe(1);
    expect((await service.findNext())?.id).toBe(p1Late.id);

    const reopened = await service.act(p1Soon.id, 'reopen');
    expect(reopened.skipped).toBeNull();
    expect(reopened.moved).toBe(0);
  });

  it('supports done, drop, reopen, notes, and instruction replies', async () => {
    const service = new TasksService(new MemoryTaskRepository());
    const task = await service.create({ title: 'Ship API' });

    const done = await service.act(task.id, 'done');
    expect(done.status).toBe('done');
    expect(done.completed).toBeTruthy();
    expect(done.completedAt).toBeTruthy();

    const editedDone = await service.update(task.id, { title: 'Ship API v2' });
    expect(editedDone.completedAt).toBe(done.completedAt);

    const dropped = await service.act(task.id, 'drop');
    expect(dropped.status).toBe('dropped');
    expect(dropped.completed).toBeNull();
    expect(dropped.completedAt).toBeNull();
    expect(dropped.dropped).toBeTruthy();

    const note = await service.addNote(task.id, {
      text: 'Check tests',
      by: 'owner',
    });
    expect(note.reply).toBeNull();
    expect(await service.listPendingInstructions()).toHaveLength(1);

    const replied = await service.replyToInstruction(note.id, {
      text: 'All green',
    });
    expect(replied.reply?.text).toBe('All green');
    expect(await service.listPendingInstructions()).toHaveLength(0);
  });

  it('throws NotFoundException on unknown ids', async () => {
    const service = new TasksService(new MemoryTaskRepository());
    await expect(service.findById('missing')).rejects.toThrow(NotFoundException);
    await expect(service.update('missing', { title: 'X' })).rejects.toThrow(
      NotFoundException,
    );
    await expect(service.remove('missing')).rejects.toThrow(NotFoundException);
    await expect(
      service.replyToInstruction('missing', { text: 'Hi' }),
    ).rejects.toThrow(NotFoundException);
  });
  it('manages brief, period checklists, days, and metrics', async () => {
    const service = new TasksService(new MemoryTaskRepository());
    const saved = await service.putBrief({
      goal: 'Ship tasks',
      checklists: { today: ['Test API'], week: ['Deploy'], month: [] },
    });
    expect(saved.goal).toBe('Ship tasks');
    expect(saved.checklists.today).toEqual([{ item: 'Test API', done: false }]);

    const marked = await service.markChecklist('today', {
      item: 'Test API',
      done: true,
    });
    expect(marked).toEqual([{ item: 'Test API', done: true }]);

    await service.patchDay('2026-12-22', { applications: 3 });
    const metrics = await service.getMetrics();
    expect(metrics.days?.['2026-12-22']).toEqual({ applications: 3 });
  });
});
