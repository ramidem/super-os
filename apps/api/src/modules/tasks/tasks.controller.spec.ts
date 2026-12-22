import { InstructionsController } from './instructions.controller';
import { MemoryTaskRepository } from './memory-task.repository';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';

describe('TasksController & InstructionsController', () => {
  it('wires task actions and instruction replies through TasksService', async () => {
    const service = new TasksService(new MemoryTaskRepository());
    const tasks = new TasksController(service);
    const instructions = new InstructionsController(service);

    const created = await tasks.create({ title: 'Wire routes', priority: 'P0' });
    expect((await tasks.findNext())?.id).toBe(created.id);
    expect(await tasks.findAll(undefined, 'open')).toHaveLength(1);

    const note = await tasks.addNote(created.id, { text: 'Verify CORS' });
    expect(await instructions.listPending()).toHaveLength(1);

    const reply = await instructions.reply(note.id, { text: 'Verified' });
    expect(reply.reply?.text).toBe('Verified');
    expect(await instructions.listPending()).toHaveLength(0);

    expect((await tasks.done(created.id)).status).toBe('done');
    expect((await tasks.reopen(created.id)).status).toBe('open');
    expect((await tasks.drop(created.id)).status).toBe('dropped');
  });
});
