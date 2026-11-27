import { app } from './app.js';
import { assertEnvironment, config } from './config.js';

assertEnvironment();
app.listen(config.port, () => console.log(`ReturnDesk API listening on port ${config.port}`));
