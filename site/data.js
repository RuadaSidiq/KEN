/* Site content. Students, testimonials, experts and topic blurbs come from the
   original homepage; topic overviews and quizzes are written for this rebuild. */
window.KH = {
  students: [
    { img: 'erin', name: 'Erin K.', field: 'Nursing', text: 'Scored 98.6% on her anatomy exam' },
    { img: 'kim', name: 'Kim B.', field: 'Physiotherapy', text: 'Got straight A’s in anatomy - with dyslexia' },
    { img: 'kiron', name: 'Kiron K.', field: 'Medicine', text: 'Went from C to A average in anatomy' },
    { img: 'alexandra', name: 'Alexandra O.', field: 'Osteopathy', text: 'Got the highest average in her year' },
    { img: 'eric', name: 'Eric F.', field: 'Athletic trainer', text: 'His class won their anatomy competition' },
    { img: 'osman', name: 'Osman E.', field: 'Dentistry', text: 'Passed dental anatomy' }
  ],
  testimonials: [
    { html: 'The <strong>BEST anatomy tool I have ever used</strong>. It is so <strong>simple to use</strong> and so <strong>effective to study with</strong>. Thank you so much for a magnificent learning experience.', name: 'Christopher E. K.', info: 'Med. Student, Australia' },
    { html: 'People do not like the memorization aspect of learning, but anatomy requires it. Kenhub’s trainer allows you to <strong>repeat structures</strong> over and over so you <strong>absorb them like a sponge</strong>.', name: 'Yasuaki Okawa', info: 'Assistant Professor, Teikyo University, Tokyo, Japan' }
  ],
  experts: [
    ['alessio', 'Alessio', 'PT, PhD'], ['christina', 'Christina', 'MD, MSc'], ['cinthia', 'Cinthia', 'MD'],
    ['claudia', 'Claudia', 'MD'], ['danijel', 'Danijel', 'PhD'], ['dimitrios', 'Dimitrios', 'MD, PhD'],
    ['jana', 'Jana', 'MD'], ['joao', 'Joao', 'BSc']
  ],
  topics: [
    {
      slug: 'human-anatomy', title: 'Human anatomy', region: 'Basics',
      blurb: 'Looking for an <strong>easy-to-understand overview</strong> of the anatomical regions, systems and organs of the human body? This is the best place to begin.',
      facts: ['About 206 bones in the adult skeleton', '11 major organ systems', 'Skin is the largest organ', '3 standard anatomical planes'],
      sections: [
        ['The anatomical position', 'All anatomical descriptions assume the body is standing upright, facing forward, arms at the sides with palms facing forward, and feet together. Terms like anterior, posterior, medial and lateral are always relative to this position.'],
        ['Planes of the body', 'The <strong>sagittal</strong> plane divides the body into left and right parts, the <strong>coronal (frontal)</strong> plane into front and back, and the <strong>transverse (axial)</strong> plane into upper and lower parts. Cross-sectional images such as CT and MRI are usually shown in these planes.'],
        ['Regions', 'The body is described in regions: head and neck, thorax, abdomen and pelvis, back, upper limb and lower limb. Studying region by region shows how bones, muscles, vessels and nerves relate to one another.'],
        ['Organ systems', 'Systems group organs by function: integumentary, skeletal, muscular, nervous, endocrine, cardiovascular, lymphatic, respiratory, digestive, urinary and reproductive. Systemic anatomy follows one system through the whole body.']
      ],
      quiz: [
        ['Which plane divides the body into front and back parts?', ['Sagittal', 'Coronal (frontal)', 'Transverse', 'Oblique'], 1],
        ['In the anatomical position, the palms face…', ['Backwards', 'Towards the thighs', 'Forwards', 'Upwards'], 2],
        ['Which is the largest organ of the human body?', ['Liver', 'Skin', 'Brain', 'Lungs'], 1],
        ['Roughly how many bones are in the adult skeleton?', ['106', '156', '206', '306'], 2],
        ['“Medial” means…', ['Closer to the midline', 'Further from the midline', 'Towards the head', 'Towards the back'], 0]
      ]
    },
    {
      slug: 'skull', title: 'Skull', region: 'Head and neck',
      blurb: 'The human skull consists of 22 bones. This is <strong>your guide to understanding</strong> the structure, features, foramina and contents of the human skull.',
      facts: ['22 bones: 8 cranial and 14 facial', 'The mandible is the only movable skull bone', 'The spinal cord exits through the foramen magnum', 'Bones are joined by sutures'],
      sections: [
        ['Neurocranium', 'Eight bones form the cranial vault and base that protect the brain: the frontal, occipital, sphenoid and ethmoid bones, and the paired parietal and temporal bones.'],
        ['Viscerocranium', 'Fourteen facial bones shape the face and house the openings of the respiratory and digestive tracts: the paired nasal, maxillae, zygomatic, lacrimal, palatine and inferior nasal conchae, plus the single vomer and mandible.'],
        ['Sutures', 'The <strong>coronal</strong> suture joins the frontal and parietal bones, the <strong>sagittal</strong> suture joins the two parietal bones, and the <strong>lambdoid</strong> suture joins the parietal and occipital bones.'],
        ['Foramina', 'Openings in the skull base transmit nerves and vessels. The largest, the <strong>foramen magnum</strong> in the occipital bone, carries the medulla oblongata as it becomes the spinal cord.']
      ],
      quiz: [
        ['How many bones make up the adult skull?', ['8', '14', '22', '28'], 2],
        ['Which suture joins the frontal and parietal bones?', ['Sagittal', 'Coronal', 'Lambdoid', 'Squamous'], 1],
        ['The foramen magnum is found in which bone?', ['Sphenoid', 'Temporal', 'Occipital', 'Ethmoid'], 2],
        ['Which skull bone forms a movable joint?', ['Maxilla', 'Mandible', 'Zygomatic', 'Vomer'], 1],
        ['How many cranial (neurocranium) bones are there?', ['6', '8', '12', '14'], 1]
      ]
    },
    {
      slug: 'head-and-neck', title: 'Head and neck anatomy', region: 'Head and neck',
      blurb: 'Head and neck anatomy can be a little tricky to learn. But don’t worry, <strong>we’ve got you covered!</strong> Master this topic here and replace your stress with success.',
      facts: ['The sternocleidomastoid divides the neck into triangles', 'The hyoid does not articulate with any other bone', 'The common carotid splits at about the level of C4', '12 pairs of cranial nerves supply the region'],
      sections: [
        ['Overview', 'The head and neck pack the brain, special senses, airway and the start of the digestive tract into a small space, connected to the rest of the body by the cervical spine, major vessels and nerves.'],
        ['Triangles of the neck', 'The <strong>sternocleidomastoid</strong> muscle divides each side of the neck into an <strong>anterior</strong> and a <strong>posterior triangle</strong>. Each triangle has predictable contents, which makes them a useful map for study and clinical examination.'],
        ['Vessels', 'The <strong>common carotid artery</strong> divides into internal and external carotid arteries at about the upper border of the thyroid cartilage (around C4). The internal jugular vein drains most of the head and runs with the carotid in the carotid sheath.'],
        ['Hyoid and larynx', 'The U-shaped <strong>hyoid bone</strong> is unique: it does not articulate with any other bone and is held in place by muscles and ligaments. Below it sits the larynx, protected by the thyroid cartilage.']
      ],
      quiz: [
        ['Which muscle divides the neck into anterior and posterior triangles?', ['Trapezius', 'Platysma', 'Sternocleidomastoid', 'Omohyoid'], 2],
        ['Which bone does not articulate with any other bone?', ['Hyoid', 'Atlas', 'Mandible', 'Clavicle'], 0],
        ['The common carotid artery usually bifurcates at about which level?', ['C1', 'C4', 'C7', 'T2'], 1],
        ['Which vein runs with the carotid artery in the carotid sheath?', ['External jugular', 'Internal jugular', 'Subclavian', 'Facial'], 1]
      ]
    },
    {
      slug: 'cranial-nerves', title: '12 cranial nerves', region: 'Neuroanatomy',
      blurb: 'An <strong>introduction to the cranial nerves</strong>. Here you can learn the names, anatomy and functions of each cranial nerve as well as <strong>mnemonics to remember them</strong>.',
      facts: ['12 pairs, numbered I–XII from front to back', 'CN III, IV and VI move the eye', 'The vagus (X) reaches the abdomen', 'The accessory (XI) supplies trapezius and SCM'],
      sections: [
        ['The twelve nerves', 'I olfactory, II optic, III oculomotor, IV trochlear, V trigeminal, VI abducens, VII facial, VIII vestibulocochlear, IX glossopharyngeal, X vagus, XI accessory, XII hypoglossal.'],
        ['A mnemonic', '“<strong>O</strong>h <strong>O</strong>h <strong>O</strong>h <strong>T</strong>o <strong>T</strong>ouch <strong>A</strong>nd <strong>F</strong>eel <strong>V</strong>ery <strong>G</strong>ood <strong>V</strong>elvet, <strong>A</strong>h <strong>H</strong>eaven” gives the first letters in order.'],
        ['Eye movements', 'The oculomotor nerve (III) supplies most extraocular muscles. The trochlear nerve (IV) supplies the <strong>superior oblique</strong>, and the abducens nerve (VI) supplies the <strong>lateral rectus</strong>.'],
        ['Face and beyond', 'The trigeminal nerve (V) carries sensation from the face and supplies the muscles of mastication. The facial nerve (VII) supplies the muscles of facial expression. The vagus nerve (X) travels down to the thoracic and abdominal organs.']
      ],
      quiz: [
        ['Which cranial nerve supplies the muscles of facial expression?', ['Trigeminal (V)', 'Facial (VII)', 'Hypoglossal (XII)', 'Glossopharyngeal (IX)'], 1],
        ['The lateral rectus muscle is supplied by…', ['Oculomotor (III)', 'Trochlear (IV)', 'Abducens (VI)', 'Optic (II)'], 2],
        ['Which nerve supplies the muscles of mastication?', ['Facial (VII)', 'Trigeminal (V)', 'Vagus (X)', 'Accessory (XI)'], 1],
        ['Which cranial nerve reaches the abdominal organs?', ['Vagus (X)', 'Accessory (XI)', 'Hypoglossal (XII)', 'Glossopharyngeal (IX)'], 0],
        ['Cranial nerve IV is the…', ['Abducens', 'Trochlear', 'Oculomotor', 'Optic'], 1],
        ['Which nerve supplies the trapezius muscle?', ['Hypoglossal (XII)', 'Accessory (XI)', 'Vagus (X)', 'Facial (VII)'], 1]
      ]
    },
    {
      slug: 'knee-joint', title: 'Knee joint', region: 'Lower extremity',
      blurb: 'How does the knee joint work? Which ligaments keep it stable? <strong>Learn everything</strong> about the anatomy and function of the knee now at Kenhub!',
      facts: ['The largest joint in the body', 'Formed by the femur, tibia and patella', 'The patella is the largest sesamoid bone', 'Two menisci cushion the joint'],
      sections: [
        ['Articulations', 'The knee is a modified hinge joint made of the <strong>tibiofemoral</strong> joint between femur and tibia and the <strong>patellofemoral</strong> joint between patella and femur. The fibula is not part of the knee joint.'],
        ['Cruciate ligaments', 'Inside the joint, the <strong>anterior cruciate ligament (ACL)</strong> stops the tibia sliding forwards on the femur, and the <strong>posterior cruciate ligament (PCL)</strong> stops it sliding backwards.'],
        ['Collateral ligaments', 'The <strong>medial collateral ligament</strong> resists valgus stress and is attached to the medial meniscus. The <strong>lateral collateral ligament</strong> resists varus stress and is separate from the lateral meniscus.'],
        ['Menisci', 'The C-shaped medial meniscus and the more circular lateral meniscus deepen the tibial surface, spread load and absorb shock. Because it is fixed to the MCL, the medial meniscus is injured more often.']
      ],
      quiz: [
        ['Which bone is NOT part of the knee joint?', ['Femur', 'Tibia', 'Patella', 'Fibula'], 3],
        ['The ACL prevents the tibia moving…', ['Backwards on the femur', 'Forwards on the femur', 'Medially', 'Into rotation only'], 1],
        ['Which meniscus is attached to the medial collateral ligament?', ['Medial', 'Lateral', 'Both', 'Neither'], 0],
        ['The patella is an example of a…', ['Flat bone', 'Sesamoid bone', 'Irregular bone', 'Short bone'], 1]
      ]
    },
    {
      slug: 'trapezius', title: 'Trapezius muscle', region: 'Spine and back',
      blurb: 'Did you know that the trapezius muscle is the <strong>most superficial of the extrinsic muscles of the back</strong>? Learn everything about it now on Kenhub!',
      facts: ['Three parts: descending, transverse, ascending', 'Motor supply: accessory nerve (CN XI)', 'Moves and stabilises the scapula', 'Blood supply: transverse cervical artery'],
      sections: [
        ['Attachments', 'The trapezius arises from the occipital bone, the ligamentum nuchae and the spinous processes of C7–T12. It inserts on the lateral third of the clavicle, the acromion and the spine of the scapula.'],
        ['Three parts', 'The <strong>descending</strong> (upper) fibres elevate the scapula, the <strong>transverse</strong> (middle) fibres retract it, and the <strong>ascending</strong> (lower) fibres depress it. Upper and lower fibres together rotate the scapula upwards so the arm can be raised above the head.'],
        ['Nerve supply', 'Motor innervation comes from the <strong>accessory nerve (CN XI)</strong>, with sensory fibres from C3 and C4. Damage to the accessory nerve causes shoulder drooping and weak shrugging.'],
        ['Blood supply', 'Mainly the <strong>transverse cervical artery</strong>, with contributions from the occipital and dorsal scapular arteries.']
      ],
      quiz: [
        ['Which nerve gives motor supply to the trapezius?', ['Dorsal scapular', 'Accessory (CN XI)', 'Long thoracic', 'Suprascapular'], 1],
        ['Which part of the trapezius elevates the scapula?', ['Descending (upper)', 'Transverse (middle)', 'Ascending (lower)', 'None of them'], 0],
        ['Retraction of the scapula is mainly done by the…', ['Descending fibres', 'Transverse fibres', 'Ascending fibres', 'Latissimus dorsi'], 1],
        ['Which artery mainly supplies the trapezius?', ['Transverse cervical', 'Thoracodorsal', 'Suprascapular', 'Vertebral'], 0]
      ]
    }
  ]
};
