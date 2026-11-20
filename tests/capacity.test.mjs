import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculatePool, TIB } from '../app/capacity.ts';

const baseline = {
  id: 'pool1', name: 'Data pool', media: 'hdd',
  alloc: {server: 24, jbod1: 60, jbod2: 60},
  driveTB: 22, spares: 4, raid: 'raidz2', width: 10,
  recordKiB: 128, ashift: 12, swapGiB: 2, fillPct: 80,
};
const tib = b => +(b/TIB).toFixed(2);

test('v10 default: 144 drives, four spares, 14 complete vdevs', () => {
  const r = calculatePool(baseline);
  assert.deepEqual([r.drives, r.vdevs, r.leftovers, tib(r.planned)], [144, 14, 0, 1706.68]);
});
test('v10 workload estimate at three modeled block sizes', () => {
  assert.deepEqual([16,128,1024].map(recordKiB => tib(calculatePool({...baseline,recordKiB}).planned)), [1492.24,1706.68,1785.46]);
});
test('two independent NVMe pools sharing one enclosure', () => {
  const nvme = {...baseline,media:'nvme',width:6,driveTB:3.84,spares:0,alloc:{s:12}};
  const write = calculatePool(nvme);
  const read = calculatePool({...nvme,raid:'raidz1'});
  assert.deepEqual([tib(write.planned),tib(read.planned),tib(write.planned+read.planned)], [22.21,26.66,48.87]);
});
test('zero assigned drives and incomplete vdevs contribute no capacity', () => {
  const empty = calculatePool({...baseline,alloc:{},spares:0});
  const nine = calculatePool({...baseline,alloc:{server:9},spares:0});
  assert.deepEqual([empty.planned,empty.slop,nine.leftovers,nine.planned], [0,0,9,0]);
});
