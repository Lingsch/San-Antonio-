// The fourteen jobs, in the order the menu shows them. Each file is loaded when it is needed.
export const JOBS = ['store', 'prof', 'bank', 'doc', 'ride', 'mall', 'barge', 'ramp', 'police', 'fire', 'airman', 'bus', 'zoo', 'alamo'];
const kept = {}; export const job = async id => kept[id] ||= (await import('./' + id + '.js')).default;
export const allJobs = () => Promise.all(JOBS.map(job));
