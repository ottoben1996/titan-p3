// Titan · Programme 3 — conseils d'exécution et vidéos (portage de Coach.kt, VideoGuide.kt, CardioVideos.kt, LauraVideos.kt)

const GUIDANCE = {
  'Knee to wall': [
    'Garde le talon au sol face au mur.',
    'Avance le genou dans l’axe des orteils.',
    'Reviens lentement sans tourner le pied.',
  ],
  'Rotation de hanche': [
    'Garde le bassin face à toi.',
    'Dessine un cercle avec le genou.',
    'Contrôle le retour sans pivoter le buste.',
  ],
  'Rotation d’épaule': [
    'Relâche la nuque et stabilise le buste.',
    'Trace un cercle lent avec le bras.',
    'Garde le dos stable pendant la rotation.',
  ],
  'Rameur': [
    'Pousse avec les jambes avant de tirer.',
    'Ouvre le buste puis tire les coudes en arrière.',
    'Tends les bras avant de replier les jambes.',
  ],
  'Coiffe des rotateurs': [
    'Garde le coude plié contre le flanc.',
    'Écarte l’avant-bras sans tourner le buste.',
    'Freine le retour en gardant l’épaule basse.',
  ],
  'Équilibre sur bosu': [
    'Centre ton pied sur le bosu.',
    'Fixe un point devant toi, genou souple.',
    'Écarte un peu les bras pour t’équilibrer.',
  ],
  'Tapis de course': [
    'Marche en relâchant les épaules.',
    'Laisse les bras accompagner tes pas.',
    'Retrouve une respiration calme et régulière.',
  ],
  'Traction assistée': [
    'Prends les poignées, paumes vers l’avant.',
    'Abaisse les épaules et tire les coudes vers le bas.',
    'Contrôle la descente sans te balancer.',
  ],
  'Chest press': [
    'Serre les omoplates contre le dossier.',
    'Pousse en gardant les poignets dans l’axe.',
    'Freine le retour des poignées vers le torse.',
  ],
  'Soulevé de terre': [
    'Centre la kettlebell entre tes pieds.',
    'Repousse le sol en gardant la charge près de toi.',
    'Recule les hanches pour reposer la charge.',
  ],
  'Vélo elliptique': [
    'Garde les pieds à plat sur les pédales.',
    'Accompagne la poussée avec le bras opposé.',
    'Maintiens une cadence fluide, épaules basses.',
  ],
  'Marche inclinée': [
    'Marche à petits pas réguliers.',
    'Regarde devant toi, buste droit.',
    'Balance les bras au rythme de tes pas.',
  ],
  'Squat sumo': [
    'Tiens l’haltère entre les jambes, pieds écartés.',
    'Oriente les genoux dans l’axe des orteils.',
    'Pousse dans les deux pieds pour remonter.',
  ],
  'Développé couché': [
    'Stabilise les omoplates sur le banc.',
    'Descends les haltères de chaque côté du torse.',
    'Pousse les deux haltères ensemble en soufflant.',
  ],
  'Rowing buste penché': [
    'Recule les hanches et incline le buste.',
    'Ramène la barre vers le ventre, coudes en arrière.',
    'Redescends la barre sans redresser le buste.',
  ],
  'Climber step': [
    'Pose le pied à plat sur chaque marche.',
    'Pousse avec la jambe sans peser sur les mains.',
    'Enchaîne les marches à cadence régulière.',
  ],
  'Climber step · Éveil': [
    'Commence par des pas faciles et réguliers.',
    'Pose tout le pied à chaque marche.',
    'Augmente progressivement la cadence.',
  ],
  'Climber step · Travail': [
    'Stabilise ta cadence de montée.',
    'Garde le buste haut, épaules relâchées.',
    'Répartis la poussée entre les deux jambes.',
  ],
  'Hip thrust': [
    'Garde les pieds à plat et les genoux alignés.',
    'Pousse dans les pieds pour lever le bassin.',
    'Serre les fessiers puis redescends lentement.',
  ],
  'RDL Smith machine': [
    'Garde les genoux souples et la barre près de toi.',
    'Recule les hanches en inclinant le buste.',
    'Avance les hanches pour te redresser.',
  ],
  'Tirage vertical': [
    'Prends la barre en prise large, épaules basses.',
    'Tire les coudes vers le bas, barre devant toi.',
    'Freine la remontée sans balancer le buste.',
  ],
  'Gainage commando': [
    'Aligne les épaules, le bassin et les talons.',
    'Passe des avant-bras aux mains, un bras à la fois.',
    'Redescends sur les avant-bras, bassin stable.',
  ],
  'Jumping jack': [
    'Écarte les pieds en levant les bras.',
    'Amortis chaque réception, genoux souples.',
    'Rapproche les pieds en abaissant les bras.',
  ],
  'Développé militaire': [
    'Place les haltères à hauteur d’épaules.',
    'Pousse les haltères vers le haut, buste stable.',
    'Contrôle la descente des deux bras ensemble.',
  ],
  'Fentes bulgares': [
    'Pose le pied arrière en hauteur, pied avant à plat.',
    'Descends en gardant le genou avant dans l’axe.',
    'Pousse dans le pied avant pour remonter.',
  ],
  'Traction australienne': [
    'Garde le corps aligné sous la barre.',
    'Tire la poitrine vers la barre, coudes en arrière.',
    'Redescends lentement sans lâcher le bassin.',
  ],
  'Swing russe': [
    'Recule les hanches, bras relâchés.',
    'Lance la kettlebell par l’extension des hanches.',
    'Accompagne son retour entre les jambes.',
  ],
  'Mountain climber': [
    'Place les épaules au-dessus des mains.',
    'Ramène un genou vers la poitrine, bassin stable.',
    'Alterne les jambes sans lever les hanches.',
  ],
  'Step up alterné': [
    'Pose tout le pied sur la box basse.',
    'Monte en poussant dans le pied sur la box.',
    'Contrôle la descente puis change de jambe.',
  ],
  'Leg press inclinée': [
    'Garde le bassin et le dos contre le dossier.',
    'Pousse à travers les deux pieds, talons en appui.',
    'Freine la descente, genoux dans l’axe des pieds.',
  ],
  'Adducteurs': [
    'Cale l’intérieur des cuisses contre les appuis.',
    'Rapproche les genoux sans élan.',
    'Contrôle la réouverture des jambes.',
  ],
  'Abducteurs': [
    'Cale l’extérieur des cuisses contre les appuis.',
    'Écarte les genoux en gardant le bassin stable.',
    'Freine le retour des jambes vers le centre.',
  ],
  'Tirage horizontal': [
    'Stabilise le buste, épaules basses.',
    'Tire les coudes en arrière et serre les omoplates.',
    'Laisse les bras se tendre sans prendre d’élan.',
  ],
  'Goblet squat': [
    'Tiens la kettlebell près de la poitrine.',
    'Descends entre les genoux, talons au sol.',
    'Pousse dans les pieds en gardant le buste haut.',
  ],
  'Pompes sur box basse': [
    'Pose les mains sur la box, corps aligné.',
    'Approche la poitrine de la box, bassin stable.',
    'Repousse la box en soufflant.',
  ],
  'Sit-up': [
    'Fléchis les genoux, pieds à plat.',
    'Redresse le buste sans tirer sur la nuque.',
    'Déroule le dos lentement vers le sol.',
  ],
  'Course sur tapis': [
    'Cours en regardant devant toi.',
    'Garde les bras souples, coudes pliés.',
    'Pose le pied sous toi à chaque foulée.',
  ],
};

export function guidance(e) { return GUIDANCE[e.name] || []; }

/** Le conseil affiché pour l'étape en cours (même rotation que coachingTip). */
export function coachingTip(day, pos) {
  const step = day.steps[pos];
  const e = day.exercises[step.index];
  const tips = guidance(e);
  if (!tips.length) return e.cue;
  const offset = e.sides ? (step.round - 1) * 2 + step.side : step.round - 1;
  return tips[offset % tips.length];
}

const V = (publisher, url, language) => ({ publisher, url, language });

export const VIDEOS = {
  'Traction assistée': V('Heracles Gym XXL', 'https://www.youtube.com/watch?v=HSDTQJiCgrw', 'FR'),
  'Chest press': V('Bodykev Coaching', 'https://www.youtube.com/watch?v=B-cCh7H0CPY', 'FR'),
  'Soulevé de terre': V('Romain Katchavenda', 'https://www.youtube.com/watch?v=7K7ejiXdaX0', 'FR'),
  'Squat sumo': V('Coach Sera', 'https://www.youtube.com/watch?v=avX87TsyNgc', 'FR'),
  'Développé couché': V('Teladoc Health', 'https://www.youtube.com/watch?v=YgjEUqt4ZR8', 'FR'),
  'Rowing buste penché': V('Antoine MH', 'https://www.youtube.com/watch?v=tE6YfTP5DzY', 'FR'),
  'Tirage vertical': V('Antoine MH', 'https://www.youtube.com/watch?v=z9fK9TGJ4Ak', 'FR'),
  'Hip thrust': V('Oval coaching', 'https://www.youtube.com/watch?v=2Fz7YCbjMJM', 'FR'),
  'RDL Smith machine': V('Live Lean TV Daily Exercises', 'https://www.youtube.com/watch?v=nmGzbW15qYo', 'EN'),
  'Gainage commando': V('EXLAY Club', 'https://www.youtube.com/watch?v=yOHOfbROSOs', 'FR'),
  'Jumping jack': V('Decathlon', 'https://www.youtube.com/watch?v=kefNHIKaNkU', 'FR'),
  'Développé militaire': V('Maxime Clergeau', 'https://www.youtube.com/watch?v=Krdz8dgb2WU', 'FR'),
  'Fentes bulgares': V('Teladoc Health Canada', 'https://www.youtube.com/watch?v=TTnTXZymUCg', 'FR'),
  'Traction australienne': V('À vos Marc', 'https://www.youtube.com/watch?v=nB2sOQ7613Q', 'FR'),
  'Swing russe': V('MSP Fitness', 'https://www.youtube.com/watch?v=N-eOdZH7TlU', 'EN'),
  'Step up alterné': V('K Squared Fitness', 'https://www.youtube.com/watch?v=BXIjbyyW7uk', 'EN'),
  'Leg press inclinée': V('Jon Healthyman', 'https://www.youtube.com/watch?v=-4WH5PWaJtA', 'FR'),
  'Adducteurs': V('Toute la musculation !', 'https://www.youtube.com/watch?v=p3yQsM1_grk', 'FR'),
  'Abducteurs': V('Toute la musculation !', 'https://www.youtube.com/watch?v=TDMroDFThJo', 'FR'),
  'Tirage horizontal': V('Fit\'distance', 'https://www.youtube.com/watch?v=mEWXXd7mJIE', 'FR'),
  'Goblet squat': V('Femme Fitness', 'https://www.youtube.com/watch?v=5z86H2vki_8', 'FR'),
  'Pompes sur box basse': V('Adrien Barboza', 'https://www.youtube.com/watch?v=uy2BfYGo0os', 'FR'),
  'Sit-up': V('WODMOOV', 'https://www.youtube.com/watch?v=I8nkRGM53cI', 'FR'),
  'Mountain climber': V('Decathlon', 'https://www.youtube.com/watch?v=5G---k3et1k', 'FR'),
  'Knee to wall': V('Le Sport Et\'', 'https://www.youtube.com/watch?v=iQUq-Tc87N0', 'FR'),
  'Rotation de hanche': V('Adam Wolf, PT.', 'https://www.youtube.com/watch?v=m_l9DCL2zL0', 'EN'),
  'Rotation d’épaule': V('Live Lean TV Daily Exercises', 'https://www.youtube.com/watch?v=_3g-LcRVJLA', 'EN'),
  'Rameur': V('CORESPA Wasquehal', 'https://www.youtube.com/watch?v=S8tsq0vqw8Y', 'FR'),
  'Coiffe des rotateurs': V('Spire Training', 'https://www.youtube.com/watch?v=cTPhjO1Xoow', 'FR'),
  'Équilibre sur bosu': V('Straight Up Spine and Posture', 'https://www.youtube.com/watch?v=COlshppreHM', 'EN'),
  'Tapis de course': V('PureGym Swiss', 'https://www.youtube.com/watch?v=2a8HSA8H6EU', 'FR'),
  'Marche inclinée': V('Vivian Ngo', 'https://www.youtube.com/watch?v=Ii71nAaRc_8', 'EN'),
  'Course sur tapis': V('TreadmillReviewGuru', 'https://www.youtube.com/watch?v=G7QjU44eBvA', 'EN'),
  'Vélo elliptique': V('PureGym Swiss', 'https://www.youtube.com/watch?v=iftQ3eVpxKY', 'FR'),
  'Climber step': V('All Strong Fitness', 'https://www.youtube.com/watch?v=k8iktBIyk8I', 'EN'),
  'Climber step · Éveil': V('All Strong Fitness', 'https://www.youtube.com/watch?v=k8iktBIyk8I', 'EN'),
  'Climber step · Travail': V('All Strong Fitness', 'https://www.youtube.com/watch?v=k8iktBIyk8I', 'EN'),
};

/** Les 8 mouvements illustrés par deux poses (départ / arrivée), comme Demo.kt. */
export const DEMOS = {
  'Coiffe des rotateurs': ['img/demo/demo_cable_external_rotation_start.webp', 'img/demo/demo_cable_external_rotation_peak.webp'],
  'Rameur': ['img/demo/demo_rowing_machine_start.webp', 'img/demo/demo_rowing_machine_peak.webp'],
  'Chest press': ['img/demo/demo_chest_press_machine_start.webp', 'img/demo/demo_chest_press_machine_peak.webp'],
  'Développé militaire': ['img/demo/demo_dumbbell_shoulder_press_start.webp', 'img/demo/demo_dumbbell_shoulder_press_peak.webp'],
  'Jumping jack': ['img/demo/demo_jumping_jacks_start.webp', 'img/demo/demo_jumping_jacks_peak.webp'],
  'Mountain climber': ['img/demo/demo_mountain_climbers_start.webp', 'img/demo/demo_mountain_climbers_peak.webp'],
  'Leg press inclinée': ['img/demo/demo_leg_press_start.webp', 'img/demo/demo_leg_press_peak.webp'],
  'Tirage horizontal': ['img/demo/demo_seated_cable_row_start.webp', 'img/demo/demo_seated_cable_row_peak.webp'],
};

