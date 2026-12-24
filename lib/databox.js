// Shared facts and request handling for the MI-RA:Datasets site, the request API and the MCP server.
// Only facts that are already on the public page belong here. Prices and turnaround are not stated
// because MI-RA Lab has not published them: requests are quoted one by one.
'use strict';

const CONTACT_EMAIL = 'mira@ihubiitmandi.in';
const CONTACT_EMAILS = ['mira@ihubiitmandi.in', 'gagan@ihubiitmandi.in'];

const STUDIO = {
  name: 'MI-RA:Datasets',
  tagline: "India's verified ground truth for physical AI: real, simulated, and measured against each other.",
  about: 'MI-RA:Datasets is the dataset initiative of MI-RA Lab (Multimodal Intelligence for Real-World Applications) at the IIT Mandi iHub and HCi Foundation, North Campus, IIT Mandi, Himachal Pradesh, India. It is more than a capture studio: MI-RA Lab captures real data, builds simulations with physics and logic built in, generates and annotates synthetic data, manages datasets and trains and benchmarks models on them, for robotics and Physical AI first, and for AI video generation, animation and research.',
  services: ['Capture', 'Simulate (physics-true twin of each capture)', 'Generate (synthetic variations, physics-checked against the real capture)', 'Annotate (real and synthetic, one schema)', 'Manage (versioned, documented datasets)', 'Train and benchmark (baselines, fine-tuning, sim-to-real reports)'],
  services_status: 'on_request',
  facilities: [
    '16 motion capture cameras for high-fidelity 3D motion capture',
    '16 cinema-grade 6K cameras plus LiDAR for 360° visual and spatial sensing',
    'A 15 ft spheroid volumetric rig, custom-built for volumetric capture',
    'Multi-sensor room: EEG, EMG, EDA and ECG for synchronized physiological data',
    'Microphone array for synchronized spatial audio',
    'Anechoic chamber: variable acoustics, NC-16 with HVAC, 0.09 to 0.17 s decay',
    'Dark room with a camera calibration station',
    'UX test and observation labs with a one-way mirror for user studies',
  ],
  contact_email: CONTACT_EMAIL,
  contact_emails: CONTACT_EMAILS,
  website: 'https://mi-ra.co.in/',
  pricing: 'Quoted per request. No public price list.',
};

const STREAMS = [
  {
    "id": "grip",
    "name": "Hand-object and bimanual manipulation",
    "summary": "Hands on objects, one or two at a time: how a robot reaches, closes, lifts, hands over and lets go.",
    "captures": [
      "Pick, place, grasp, lift and release",
      "Sorting and stacking objects",
      "Opening doors, drawers and containers",
      "Using tools and assembling parts",
      "Two-handed coordination"
    ],
    "signals": [
      "RGB",
      "RGB-D",
      "Wrist camera",
      "Joint positions",
      "Joint velocities",
      "Gripper state",
      "End-effector pose",
      "Force / torque"
    ],
    "built_for": "Humanoid companies, warehouse automation, industrial robotics and general-purpose robot developers.",
    "rare_in_market": false
  },
  {
    "id": "tele",
    "name": "Teleoperation and human demonstration",
    "summary": "An expert operator drives the robot, and every command is recorded beside the robot’s response.",
    "captures": [
      "Robot demonstrations driven by a human operator",
      "Hand and arm movement",
      "Whole-body task execution",
      "Operator commands and robot responses",
      "Successful and unsuccessful demonstrations"
    ],
    "signals": [
      "RGB cameras",
      "Robot joint states",
      "Action commands",
      "End-effector pose",
      "Controller inputs",
      "Timestamps"
    ],
    "built_for": "Vision-language-action model developers, humanoid manufacturers and Physical AI startups.",
    "rare_in_market": false
  },
  {
    "id": "force",
    "name": "Force, torque and tactile interaction",
    "summary": "What contact actually feels like, not just how it looks.",
    "captures": [
      "Grasping force",
      "Contact and slip detection",
      "Pushing, pulling and pressing",
      "Deforming and handling objects",
      "Safe physical contact between people and robots"
    ],
    "signals": [
      "Six-axis force / torque",
      "Tactile sensors",
      "Joint torque",
      "RGB-D"
    ],
    "built_for": "Dexterous manipulation, industrial robotics, humanoid hands and precision automation.",
    "rare_in_market": true
  },
  {
    "id": "walk",
    "name": "Locomotion and whole-body movement",
    "summary": "Walking, turning, climbing and catching balance, with motion-capture ground truth.",
    "captures": [
      "Walking forward, backward and sideways",
      "Turning and changing direction",
      "Climbing and descending stairs",
      "Walking on uneven ground",
      "Keeping and recovering balance",
      "Walking while carrying objects"
    ],
    "signals": [
      "IMU",
      "Joint states",
      "Foot pressure and contact",
      "RGB-D",
      "LiDAR",
      "Motion-capture ground truth"
    ],
    "built_for": "Humanoid robot manufacturers, mobile robotics and legged robotics.",
    "rare_in_market": false
  },
  {
    "id": "nav",
    "name": "Navigation and spatial understanding",
    "summary": "Finding a way through rooms, corridors and crowds without touching anything.",
    "captures": [
      "Indoor and outdoor navigation",
      "Avoiding obstacles",
      "Avoiding people and moving objects",
      "Spatial mapping and localisation",
      "Moving through crowded spaces"
    ],
    "signals": [
      "RGB",
      "RGB-D",
      "LiDAR",
      "IMU",
      "Odometry",
      "Ground-truth position"
    ],
    "built_for": "Autonomous mobile robots, warehouse robotics, service robots and mobile manipulation.",
    "rare_in_market": false
  },
  {
    "id": "ego",
    "name": "Egocentric human activity and motion",
    "summary": "Everyday tasks seen through the performer’s own eyes, with every finger tracked.",
    "captures": [
      "First-person video of daily activity",
      "Hand-object interaction",
      "Human demonstrations of daily tasks",
      "Body and hand skeletal movement",
      "Retargeting human motion onto robots"
    ],
    "signals": [
      "Head-mounted RGB",
      "Motion capture",
      "Hand tracking",
      "Wearable motion sensors"
    ],
    "built_for": "Humanoid robotics, imitation learning, household robots and human-robot interaction.",
    "rare_in_market": true
  },
  {
    "id": "vla",
    "name": "Vision-language-action",
    "summary": "A spoken instruction, what the robot saw, and what it did next, tied together step by step.",
    "captures": [
      "Natural-language commands",
      "The matching visual observations",
      "The robot action for each instruction",
      "Multi-step task demonstrations",
      "Decisions that depend on context"
    ],
    "signals": [
      "RGB / RGB-D",
      "Language and audio",
      "Robot state",
      "Action trajectories"
    ],
    "built_for": "Foundation-model companies, Physical AI developers and general-purpose humanoid platforms.",
    "rare_in_market": false
  },
  {
    "id": "fail",
    "name": "Failure, recovery and long-horizon tasks",
    "summary": "The dropped object and the second try, kept and labelled instead of cut.",
    "captures": [
      "Failed grasps and dropped objects",
      "Collisions and blocked paths",
      "Recovery actions",
      "Repeated attempts and replanning",
      "Long sequences of many subtasks"
    ],
    "signals": [
      "Every observation stream",
      "Actions",
      "Robot state",
      "Contact",
      "Failure and recovery labels"
    ],
    "built_for": "Reliable autonomous robots, industrial deployment and safety-critical Physical AI.",
    "rare_in_market": true
  }
];

// Status words: 'sample' = sample files are public now, 'on_request' = captured to order with no public
// sample, 'coming_soon' = not offered yet. Keep these honest: buyers will ask for the files.
const CAPTURE_CLASSES = [
  { id: 'exo_mocap', name: 'Exocentric mocap', holds: 'Skeleton, hands, objects', status: 'sample', note: 'Body skeleton takes are public in the motion viewer (/viewer/). Hand and object tracking on request.' },
  { id: 'multiview_rgb', name: 'Multiview 360° RGB', holds: 'Calibrated, 4D reconstruction-ready', status: 'sample', note: 'One take from 16 synchronised cameras on the multiview page (/multiview/). Camera calibration on request.' },
  { id: 'egocentric', name: 'Egocentric', holds: 'Head, wrist, gaze', status: 'coming_soon', note: '' },
  { id: 'ego_exo', name: 'Ego + Exo fused', holds: 'Egocentric and exocentric on a single clock (flagship)', status: 'coming_soon', note: 'First reference benchmark in preparation: bimanual hand-object tasks with object pose, contact labels, a simulated twin, and LeRobot and OpenUSD exports.' },
  { id: 'spatial', name: 'Spatial', holds: 'LiDAR, depth, mmWave radar', status: 'on_request', note: 'Recorded in the Multi-Sensor Room.' },
  { id: 'contact_physiology', name: 'Physiology', holds: 'EEG, EMG, EDA, ECG', status: 'on_request', note: 'EEG, EMG, EDA and ECG in the multi-sensor room.' },
  { id: 'robot_native', name: 'Robot-native', holds: 'Teleoperation, joint states, actions, stereo', status: 'coming_soon', note: '' },
  { id: 'synthetic', name: 'Synthetic and SimReady', holds: 'Simulated episodes, scenes, assets, with physics and logic built in, each paired with the real capture it came from', status: 'on_request', note: 'Generated to order from a real capture. First public paired set ships with the reference benchmark.' },
];

const FORMATS = [
  { name: 'BVH', group: 'motion and video', status: 'sample' },
  { name: 'FBX', group: 'motion and video', status: 'sample' },
  { name: 'Video (MP4)', group: 'motion and video', status: 'sample' },
  { name: 'C3D', group: 'motion and video', status: 'on_request' },
  { name: 'LeRobot', group: 'robot learning', status: 'coming_soon' },
  { name: 'RLDS', group: 'robot learning', status: 'coming_soon' },
  { name: 'MCAP', group: 'robot learning', status: 'coming_soon' },
  { name: 'HDF5', group: 'robot learning', status: 'coming_soon' },
  { name: 'OpenUSD', group: 'simulation', status: 'coming_soon' },
  { name: 'MJCF / URDF', group: 'simulation', status: 'coming_soon' },
];

const OPTIONS = {
  use: ['Robotics and Physical AI', 'AI video generation and animation', 'Games, film and XR', 'Healthcare and sports research', 'Other'],
  deliverables: [
    'Motion files (BVH, FBX or C3D)',
    'Multi-view source video',
    'Retargeted 3D character renders',
    'Pose or skeleton reference video for video models',
    'Robot-ready task data',
    'Robot learning formats (LeRobot, RLDS, MCAP or HDF5)',
    'Simulation assets (OpenUSD, MJCF or URDF)',
    'Simulated twin paired with the real capture',
    'Synthetic variations generated from the capture',
    'Annotations',
    'Data management, model training or benchmarking',
    'Not sure yet',
  ],
  performers: ['1', '2', '3 or more', 'Not sure'],
};

const LIMITS = { short: 200, long: 4000 };

function clean(v, max) {
  if (v === undefined || v === null) return '';
  return String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);
}
function list(v, allowed) {
  const arr = Array.isArray(v) ? v : (v ? [v] : []);
  return arr.map(x => clean(x, LIMITS.short)).filter(x => !allowed || allowed.includes(x)).slice(0, 20);
}

// Returns { ok, request, errors }.
function validateRequest(input) {
  const i = input || {};
  const streamIds = STREAMS.map(s => s.id);
  const r = {
    name: clean(i.name, LIMITS.short),
    email: clean(i.email, LIMITS.short),
    organisation: clean(i.organisation || i.organization, LIMITS.short),
    use: clean(i.use, LIMITS.short),
    motions: clean(i.motions, LIMITS.long),
    performers: clean(i.performers, LIMITS.short),
    styles: clean(i.styles, LIMITS.long),
    deliverables: list(i.deliverables, OPTIONS.deliverables),
    streams: list(i.streams, streamIds),
    volume: clean(i.volume, LIMITS.short),
    needed_by: clean(i.needed_by, LIMITS.short),
    notes: clean(i.notes, LIMITS.long),
    source: clean(i.source, 40) || 'website',
  };
  const errors = [];
  if (!r.name) errors.push('name is required');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email)) errors.push('a valid email is required');
  if (!r.motions) errors.push('motions is required: describe what should be captured');
  if (r.use && !OPTIONS.use.includes(r.use)) errors.push('use must be one of: ' + OPTIONS.use.join(', '));
  if (r.performers && !OPTIONS.performers.includes(r.performers)) errors.push('performers must be one of: ' + OPTIONS.performers.join(', '));
  return { ok: errors.length === 0, request: r, errors };
}

function formatRequest(r) {
  const names = r.streams.map(id => (STREAMS.find(s => s.id === id) || {}).name || id);
  const line = (k, v) => (v && (!Array.isArray(v) || v.length)) ? `${k}: ${Array.isArray(v) ? v.join('; ') : v}` : null;
  return [
    'MI-RA:Datasets custom capture request',
    '',
    line('Name', r.name), line('Email', r.email), line('Organisation', r.organisation),
    line('Use', r.use), line('Performers', r.performers),
    line('Deliverables', r.deliverables), line('Robot-ready task types', names),
    line('Volume', r.volume), line('Needed by', r.needed_by), line('Sent from', r.source),
    '', 'Motions to capture:', r.motions,
    r.styles ? '\nStyles or characters the motion will drive:\n' + r.styles : null,
    r.notes ? '\nNotes:\n' + r.notes : null,
  ].filter(x => x !== null).join('\n');
}

function subjectFor(r) {
  return `MI-RA:Datasets capture request: ${r.organisation || r.name}${r.use ? ' (' + r.use + ')' : ''}`.slice(0, 160);
}

function mailtoFor(r) {
  return `mailto:${CONTACT_EMAILS.join(',')}?subject=${encodeURIComponent(subjectFor(r))}&body=${encodeURIComponent(formatRequest(r))}`;
}

// Sends a valid request to the webhook set in DATABOX_REQUEST_WEBHOOK (for example the Google Apps
// Script in docs/apps-script.gs, which writes a row to a Sheet and emails the team).
async function forwardRequest(r, env) {
  const url = (env || process.env).DATABOX_REQUEST_WEBHOOK;
  if (!url) return { forwarded: false, reason: 'not_configured' };
  const secret = (env || process.env).DATABOX_WEBHOOK_SECRET || '';
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'text/plain;charset=utf-8' }, // Apps Script reads the raw body
    body: JSON.stringify({ secret, received_at: new Date().toISOString(), subject: subjectFor(r), summary: formatRequest(r), request: r }),
    redirect: 'follow',
  });
  if (!res.ok) return { forwarded: false, reason: 'webhook_status_' + res.status };
  return { forwarded: true };
}

module.exports = { CONTACT_EMAIL, CONTACT_EMAILS, STUDIO, STREAMS, CAPTURE_CLASSES, FORMATS, OPTIONS, validateRequest, formatRequest, subjectFor, mailtoFor, forwardRequest };
