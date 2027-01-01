'use strict';
// Node wrapper; the migration rules themselves are shared with the browser bundle.
const {inspectLegacySave}=require('./legacy-preflight.cjs');
const {createMigrationApi}=require('./migration-core.cjs');
module.exports=createMigrationApi(inspectLegacySave);
