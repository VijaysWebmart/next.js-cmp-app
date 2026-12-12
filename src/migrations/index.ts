import * as migration_20261210_085202_initial from './20261210_085202_initial';
import * as migration_20261210_093815_page_builder from './20261210_093815_page_builder';

export const migrations = [
  {
    up: migration_20261210_085202_initial.up,
    down: migration_20261210_085202_initial.down,
    name: '20261210_085202_initial',
  },
  {
    up: migration_20261210_093815_page_builder.up,
    down: migration_20261210_093815_page_builder.down,
    name: '20261210_093815_page_builder'
  },
];
