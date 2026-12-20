/* Unscroll — demo dataset.
   Everything here is fictional and lives in the browser only.
   No network calls, no accounts, no tracking. */
window.UNCROLL_DATA = (function () {
  'use strict';

  var me = {
    id: 'me',
    name: 'You',
    handle: 'your.handle',
    color: '#5b8cff',
    bio: 'Reading the feed on purpose.'
  };

  var accounts = [
    { id: 'a1',  name: 'Mira Solace',   handle: 'mira.makes',   color: '#e07a5f', bio: 'Ceramics and slow mornings.' },
    { id: 'a2',  name: 'Theo Park',     handle: 'theo.builds',  color: '#3d8b6e', bio: 'Woodwork, no screws.' },
    { id: 'a3',  name: 'Juniper Lane',  handle: 'juniper.lane', color: '#7b6cf6', bio: 'Photographs the early light.' },
    { id: 'a4',  name: 'Cassius Reed',  handle: 'cassius.codes',color: '#4c9ffe', bio: 'Teaches rules to machines.' },
    { id: 'a5',  name: 'Alba Ferreira', handle: 'alba.rides',   color: '#f2a65a', bio: 'Rides hills, drinks coffee.' },
    { id: 'a6',  name: 'Noor Haddad',   handle: 'noor.writes',  color: '#e56b9f', bio: 'Small poems, slightly broken.' },
    { id: 'a7',  name: 'Felix Marlow',  handle: 'felix.music',  color: '#3ec6b8', bio: 'Synths that behave badly.' },
    { id: 'a8',  name: 'Sana Iqbal',    handle: 'sana.plants',  color: '#6fbf5a', bio: 'Houseplants, negotiations.' },
    { id: 'a9',  name: 'Otto Berg',     handle: 'otto.skates',  color: '#c8b24a', bio: 'Everything is a ledge.' },
    { id: 'a10', name: 'Priya Nair',    handle: 'priya.cooks',  color: '#e0574f', bio: 'Sunday sauce, hour three.' },
    { id: 'a11', name: 'Leo Fontaine',  handle: 'leo.draws',    color: '#e59ad0', bio: 'Ink, cats, autumn fairs.' },
    { id: 'a12', name: 'Hana Kim',      handle: 'hana.stargazes', color: '#5a6fd6', bio: 'Points at the sky.' }
  ];

  /* Stories: only from people you follow. Each story has one or more items.
     Viewing is bounded: one tap, one item, and it stops at the end. */
  var stories = [
    { id: 's1', account: 'a12', time: '22m', items: [
      { id: 's1i1', art: 'radial-gradient(circle at 50% 30%, #8fa2ff 0%, #2b3a8f 45%, #0a0f2e 100%)', caption: 'Saturn is out. Ten minutes at the telescope.' }
    ] },
    { id: 's2', account: 'a1', time: '48m', items: [
      { id: 's2i1', art: 'linear-gradient(160deg, #f0c27f 0%, #d9825f 55%, #8f4a3c 100%)', caption: 'Packing the kiln, fingers crossed.' },
      { id: 's2i2', art: 'linear-gradient(160deg, #e8b04a 0%, #c96f4a 60%, #7d3b2e 100%)', caption: 'Three survivors. One proud lump.' }
    ] },
    { id: 's3', account: 'a10', time: '1h', items: [
      { id: 's3i1', art: 'radial-gradient(circle at 60% 40%, #ff9a76 0%, #d43d2a 55%, #5c140c 100%)', caption: 'The sauce, in its natural habitat.' }
    ] },
    { id: 's4', account: 'a3', time: '2h', items: [
      { id: 's4i1', art: 'linear-gradient(180deg, #ffd29d 0%, #f28c6b 45%, #7a4a8f 100%)', caption: 'Golden hour from the roof.' }
    ] },
    { id: 's5', account: 'a4', time: '3h', items: [
      { id: 's5i1', art: 'conic-gradient(from 210deg at 50% 50%, #101832, #2b6cb0, #63e6e2, #101832)', caption: 'Flow fields, live. The sea sorting itself out.' }
    ] },
    { id: 's6', account: 'a8', time: '5h', items: [
      { id: 's6i1', art: 'radial-gradient(circle at 40% 30%, #b7e4a8 0%, #4e9a4e 55%, #1d3b1d 100%)', caption: 'Plant move, day one. We negotiated.' }
    ] },
    { id: 's7', account: 'a7', time: '7h', items: [
      { id: 's7i1', art: 'linear-gradient(135deg, #0b2b2b 0%, #1e7f7f 55%, #7de8dd 100%)', caption: 'Studio, unmixed. Tape hiss and a rainy window.' }
    ] },
    { id: 's8', account: 'a5', time: '9h', items: [
      { id: 's8i1', art: 'linear-gradient(180deg, #ffd98a 0%, #f08a4b 55%, #8a3b2e 100%)', caption: 'Start line, 7am. Hills optional.' }
    ] },
    { id: 's9', account: 'a9', time: '12h', items: [
      { id: 's9i1', art: 'linear-gradient(150deg, #4a4a4a 0%, #8a8a7a 50%, #d8cf9a 100%)', caption: 'The ledge that got away.' }
    ] },
    { id: 's10', account: 'a6', time: '14h', items: [
      { id: 's10i1', art: 'linear-gradient(160deg, #f7c6d9 0%, #d96ba0 55%, #6e2a55 100%)', caption: 'Page 41, revisited. Still too neat.' }
    ] }
  ];

  /* Posts: newest first, from people you follow. The list is finite and
     loads in explicit batches — there is no scroll-triggered loading. */
  var posts = [
    { id: 'p1',  account: 'a1',  time: '18m', art: 'linear-gradient(150deg, #f0c27f 0%, #d9825f 55%, #8f4a3c 100%)',
      caption: 'Kiln opened this morning. Twelve mugs, three survivors, one very proud lump of clay.',
      likes: 214, comments: [
        { account: 'a8',  text: 'The survivors look magnificent.' },
        { account: 'a11', text: 'Can I paint one?' }
      ] },
    { id: 'p2',  account: 'a2',  time: '42m', art: 'linear-gradient(150deg, #8fbf8a 0%, #3d8b6e 55%, #1d3b2a 100%)',
      caption: 'Drawer joinery for the sideboard. No screws, no nails, just wood doing what it wants to do.',
      likes: 168, comments: [
        { account: 'a1',  text: 'That grain is doing the work, not you.' },
        { account: 'a5',  text: 'Solid. Clean. Hungry for more.' }
      ] },
    { id: 'p3',  account: 'a3',  time: '1h',  art: 'linear-gradient(180deg, #c9b8ff 0%, #7b6cf6 50%, #2b2350 100%)',
      caption: 'Shot on the roof at 6:42. The city keeps the best light for people who wake up early.',
      likes: 342, comments: [
        { account: 'a12', text: '6:42 is a real colour.' },
        { account: 'a6',  text: 'Waking up early is a real colour.' }
      ] },
    { id: 'p4',  account: 'a4',  time: '2h',  art: 'conic-gradient(from 40deg at 50% 50%, #0b1a33, #2b6cb0, #63e6e2, #0b1a33)',
      caption: 'New sketch: flow fields trained on tide charts. The sea, sorting itself out.',
      likes: 197, comments: [
        { account: 'a7',  text: 'Give it a sound next.' },
        { account: 'a10', text: 'I would hang this above the sauce.' }
      ] },
    { id: 'p5',  account: 'a5',  time: '3h',  art: 'linear-gradient(180deg, #ffd98a 0%, #f08a4b 55%, #8a3b2e 100%)',
      caption: '47km before breakfast. Hills were optional, coffee was mandatory.',
      likes: 256, comments: [
        { account: 'a9',  text: '47km is a warm-up.' },
        { account: 'a2',  text: 'Coffee first. Correct order.' }
      ] },
    { id: 'p6',  account: 'a6',  time: '4h',  art: 'linear-gradient(160deg, #f7c6d9 0%, #d96ba0 55%, #6e2a55 100%)',
      caption: 'Draft 4 of the small poem about the bus stop. Still too neat. Good poems are slightly broken.',
      likes: 189, comments: [
        { account: 'a11', text: 'Break it. Then send it.' },
        { account: 'a3',  text: 'Draft 5 is waiting.' }
      ] },
    { id: 'p7',  account: 'a7',  time: '6h',  art: 'linear-gradient(135deg, #0b2b2b 0%, #1e7f7f 55%, #7de8dd 100%)',
      caption: 'Patch of the week: a synth that only plays when you stop touching it.',
      likes: 143, comments: [
        { account: 'a4',  text: 'It sounds like my code.' },
        { account: 'a6',  text: 'A poem about it, please.' }
      ] },
    { id: 'p8',  account: 'a8',  time: '8h',  art: 'radial-gradient(circle at 40% 30%, #b7e4a8 0%, #4e9a4e 55%, #1d3b1d 100%)',
      caption: 'Repotted the monstera and immediately apologized to it.',
      likes: 301, comments: [
        { account: 'a10', text: 'The monstera accepts.' },
        { account: 'a1',  text: 'It knows. It always knew.' }
      ] },
    { id: 'p9',  account: 'a9',  time: '10h', art: 'linear-gradient(150deg, #4a4a4a 0%, #8a8a7a 50%, #d8cf9a 100%)',
      caption: 'Landed a kickflip after six weeks. The sidewalk won the rematch.',
      likes: 224, comments: [
        { account: 'a5',  text: 'The sidewalk always wins eventually.' },
        { account: 'a12', text: 'Gravity is undefeated.' }
      ] },
    { id: 'p10', account: 'a10', time: '12h', art: 'radial-gradient(circle at 60% 40%, #ff9a76 0%, #d43d2a 55%, #5c140c 100%)',
      caption: 'Sunday sauce, hour three. The kitchen smells like my grandmother’s street.',
      likes: 412, comments: [
        { account: 'a6',  text: 'This is the best sentence all week.' },
        { account: 'a8',  text: 'Save me a jar.' }
      ] },
    { id: 'p11', account: 'a11', time: '15h', art: 'linear-gradient(160deg, #ffd7ec 0%, #e59ad0 55%, #7a3b66 100%)',
      caption: 'Ink study of the cat who supervises the studio. She is strict.',
      likes: 278, comments: [
        { account: 'a1',  text: 'She has notes.' },
        { account: 'a9',  text: 'She is the supervisor.' }
      ] },
    { id: 'p12', account: 'a12', time: '18h', art: 'radial-gradient(circle at 50% 30%, #8fa2ff 0%, #2b3a8f 45%, #0a0f2e 100%)',
      caption: 'Jupiter and its moons, stacked in one frame. We are so small and so curious.',
      likes: 529, comments: [
        { account: 'a3',  text: 'Stacked like that, the moons tell a story.' },
        { account: 'a4',  text: 'Small and curious is the whole job.' }
      ] },
    { id: 'p13', account: 'a1',  time: '1d',  art: 'linear-gradient(150deg, #e8b04a 0%, #c96f4a 60%, #7d3b2e 100%)',
      caption: 'Glaze tests lined up like a tiny choir. One of them sings.',
      likes: 156, comments: [
        { account: 'a10', text: 'The second one. It knows it sings.' }
      ] },
    { id: 'p14', account: 'a2',  time: '1d',  art: 'linear-gradient(150deg, #a9885a 0%, #6b4a2e 55%, #2e1d12 100%)',
      caption: 'Sharpened every chisel today. My hands smell like metal and pine.',
      likes: 98, comments: [
        { account: 'a9', text: 'That smell is the whole hobby.' }
      ] },
    { id: 'p15', account: 'a3',  time: '1d',  art: 'linear-gradient(180deg, #9fb4c7 0%, #5a7a96 55%, #1f2f3d 100%)',
      caption: 'Rain on the lens, coffee in hand. Some mornings the camera just watches.',
      likes: 267, comments: [
        { account: 'a12', text: 'The rain did the focusing for you.' }
      ] },
    { id: 'p16', account: 'a4',  time: '1d',  art: 'conic-gradient(from 200deg at 50% 50%, #101832, #2b6cb0, #63e6e2, #101832)',
      caption: 'I gave the algorithm a rule: never draw the same line twice. It drew 10,000.',
      likes: 181, comments: [
        { account: 'a7', text: 'It understood the assignment too well.' }
      ] },
    { id: 'p17', account: 'a5',  time: '2d',  art: 'linear-gradient(180deg, #ffe3a8 0%, #e89b5a 55%, #7a4a2e 100%)',
      caption: 'Found a new climb. My legs filed a complaint.',
      likes: 145, comments: [
        { account: 'a9', text: 'Complaint denied. Climb again.' }
      ] },
    { id: 'p18', account: 'a6',  time: '2d',  art: 'linear-gradient(160deg, #f7d9e6 0%, #c98ab5 55%, #5e2a4a 100%)',
      caption: 'Reading at the small bookstore on 5th. Somebody dog-eared page 41. I respect it.',
      likes: 203, comments: [
        { account: 'a11', text: 'Page 41 is a public service.' }
      ] },
    { id: 'p19', account: 'a7',  time: '2d',  art: 'linear-gradient(135deg, #123a3a 0%, #2a8f8f 55%, #a8e8e0 100%)',
      caption: 'Tape hiss and a rainy window. New track is just that, looped honestly.',
      likes: 132, comments: [
        { account: 'a4', text: 'Honest loops are the best loops.' }
      ] },
    { id: 'p20', account: 'a8',  time: '2d',  art: 'radial-gradient(circle at 60% 30%, #cde8b8 0%, #5fae5f 55%, #244224 100%)',
      caption: 'The fern has opinions about the window. We negotiated.',
      likes: 244, comments: [
        { account: 'a1', text: 'The fern won. It always wins.' }
      ] },
    { id: 'p21', account: 'a9',  time: '3d',  art: 'linear-gradient(150deg, #5a5a5a 0%, #9a9a8a 50%, #e0d8a8 100%)',
      caption: 'Skated the empty schoolyard at dusk. Everything is a ledge if you believe.',
      likes: 176, comments: [
        { account: 'a5', text: 'Belief is half the trick.' }
      ] },
    { id: 'p22', account: 'a10', time: '3d',  art: 'radial-gradient(circle at 50% 40%, #ffc08a 0%, #d46a3a 55%, #5c1e0c 100%)',
      caption: 'Cardamom buns, second rise. The house is warm and the timer is honest.',
      likes: 388, comments: [
        { account: 'a8', text: 'The timer is the only honest one.' },
        { account: 'a11', text: 'I can smell this post.' }
      ] },
    { id: 'p23', account: 'a11', time: '3d',  art: 'linear-gradient(160deg, #ffe0f0 0%, #d08ac0 55%, #6e3a66 100%)',
      caption: 'Poster draft for the autumn fair. Too many cats? There is no such number.',
      likes: 319, comments: [
        { account: 'a6', text: 'There is no such number.' }
      ] },
    { id: 'p24', account: 'a12', time: '4d',  art: 'radial-gradient(circle at 50% 35%, #a8b8ff 0%, #3a4a9f 50%, #080d26 100%)',
      caption: 'Saturn tonight, clear as a thumbprint. Go look if you can.',
      likes: 464, comments: [
        { account: 'a3', text: 'I looked. Worth it.' }
      ] }
  ];

  /* Direct messages: only people you follow. Replies are canned demo lines. */
  var conversations = [
    { id: 'c1', account: 'a1', time: '12m', messages: [
      { from: 'them', text: 'The kiln is cooling. Want first pick of the survivors?', time: '12m' },
      { from: 'me',   text: 'Obviously. The little bowl?', time: '11m' },
      { from: 'them', text: 'The little bowl is yours.', time: '10m' }
    ], replies: [
      'Deal. I will bring coffee as payment.',
      'Kiln gods willing, there will be more next week.',
      'First pick is a serious responsibility.'
    ] },
    { id: 'c2', account: 'a3', time: '38m', messages: [
      { from: 'them', text: 'Sending you the rooftop roll. The 6:42 shot is the best one.', time: '38m' },
      { from: 'me',   text: 'The colour in that one is unreal.', time: '35m' },
      { from: 'them', text: 'Early light does all the work.', time: '34m' }
    ], replies: [
      'Print it large. I will find a wall.',
      'Teach me the settings?',
      'Worth the early alarm.'
    ] },
    { id: 'c3', account: 'a10', time: '1h', messages: [
      { from: 'them', text: 'Bringing buns on Sunday. Cardamom, second rise.', time: '1h' },
      { from: 'me',   text: 'I will bring an appetite and nothing else.', time: '58m' },
      { from: 'them', text: 'That is the correct contribution.', time: '57m' }
    ], replies: [
      'Sunday works. I will be hungry on purpose.',
      'Save me the corner one.',
      'Your sauce is invited too.'
    ] },
    { id: 'c4', account: 'a7', time: '2h', messages: [
      { from: 'them', text: 'The new patch is stupid. It only plays when I stop touching it.', time: '2h' },
      { from: 'me',   text: 'That is the whole idea. You are the instrument.', time: '2h' },
      { from: 'them', text: 'I do not want that much power.', time: '1h' }
    ], replies: [
      'It loops honestly. That is enough.',
      'Record it. I will listen twice.',
      'Stop touching it and see what happens.'
    ] },
    { id: 'c5', account: 'a12', time: '3h', messages: [
      { from: 'them', text: 'Saturn is so clear tonight. Ten minutes at the telescope.', time: '3h' },
      { from: 'me',   text: 'I looked from the balcony. Small but certain.', time: '3h' },
      { from: 'them', text: 'Small and certain is the best kind of certain.', time: '2h' }
    ], replies: [
      'Jupiter next. I will set a reminder.',
      'The sky is showing off again.',
      'Go look if you can.'
    ] },
    { id: 'c6', account: 'a8', time: '5h', messages: [
      { from: 'them', text: 'Monsteras are drama queens. The fern has filed a complaint.', time: '5h' },
      { from: 'me',   text: 'The fern should unionize with the rest of the shelf.', time: '4h' },
      { from: 'them', text: 'Union negotiations begin at the window.', time: '4h' }
    ], replies: [
      'The monstera accepts the terms.',
      'Negotiate in good faith. And light.',
      'Tell the fern I said hello.'
    ] }
  ];

  return { me: me, accounts: accounts, stories: stories, posts: posts, conversations: conversations };
})();
