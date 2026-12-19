import Guide from '../components/Guide';
import snapshot from '../../data/snapshot.json';
import schedules from '../../data/schedules.json';
import type { Snapshot, Schedule } from '../lib/domain';
export default function Page() {
  return <Guide snapshot={snapshot as unknown as Snapshot} schedules={schedules as Schedule[]} />;
}
