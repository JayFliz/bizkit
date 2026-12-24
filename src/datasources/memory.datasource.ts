import {juggler} from '@loopback/repository';

const config = {
  name: 'memory',
  connector: 'memory',
  localStorage: '',
  file: './data/db.json',
};

export class MemoryDataSource extends juggler.DataSource {
  static dataSourceName = 'memory';
  static readonly defaultConfig = config;

  constructor() {
    super(config);
  }
}
