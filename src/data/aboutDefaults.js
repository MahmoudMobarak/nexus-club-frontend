/**
 * Default text for the About page. The admin page can replace any part of it;
 * the saved copy lives in the Firestore document pages/about.
 *
 * Photos are not stored here. Uploaded photos live in the photos collection and
 * appear in a slot only after an admin or advisor approves them.
 */
export const aboutDefaults = {
  hero: {
    eyebrow: 'About Nexus',
    title: "Think Beyond. Create What's Next.",
    subtitle:
      'Nexus Club is the student-led innovation community at The Westminster School, Dubai. We turn everyday campus problems into real projects, and we learn by building.',
    mission:
      'Grades 7–13 build, test and show real work. Teachers supervise every session, and the school approves every activity.',
  },
  art: {
    image: '/media/mascot.png',
    alt: '',
  },
  community: {
    title: 'By the School Community, For the School Community',
    lead:
      'Through this initiative, students will be encouraged to identify challenges and areas for improvement within the school environment, including sustainability, wellbeing, technology, infrastructure and everyday campus experiences. Working collaboratively, they will brainstorm, research and develop innovative solutions that can be evaluated and, where appropriate, presented to the relevant school authorities for consideration and potential implementation.',
    platform:
      'Nexus will also serve as a platform for students to participate in external competitions, establish partnerships with organisations, gain practical experience and represent the school in innovation-related initiatives.',
    focus: [
      { title: 'Sustainability', body: 'Waste, energy, water and resource efficiency.' },
      { title: 'Wellbeing', body: 'Access, comfort and the student experience.' },
      { title: 'Technology', body: 'Digital tools, automation and better systems.' },
      { title: 'Infrastructure', body: 'How spaces, signs and services work.' },
      {
        title: 'Everyday campus experiences',
        body: 'Small daily problems that are easy to miss.',
      },
    ],
    extras: [
      { title: 'External competitions', body: 'Teams enter school and national challenges.' },
      { title: 'Partnerships', body: 'We work with clubs, companies and the school.' },
      { title: 'Practical experience', body: 'Real briefs, real testing, real feedback.' },
      { title: 'Representing the school', body: 'Students present our work to other schools.' },
    ],
  },
  // No sample photos. Empty slots show a "not added yet" tile until the team
  // uploads real, school-approved photos.
  memories: [],
  faq: [
    {
      question: 'Who can join Nexus Club?',
      answer:
        'Every student in Grades 7–13 at The Westminster School, Dubai. No previous experience is needed.',
    },
    {
      question: 'Who supervises the club?',
      answer:
        'A teacher coordinator supervises every session. The school approves every activity, external visit and competition entry.',
    },
    {
      question: 'Do I need my own equipment?',
      answer:
        'No. We start with school equipment and shared kits. If a competition needs a team kit, the school confirms this in advance.',
    },
    {
      question: 'Can my photo appear on this website?',
      answer:
        'Only with school-approved media consent. Photos uploaded on this page stay hidden until an admin or advisor approves them.',
    },
    {
      question: 'How do I ask a question?',
      answer:
        'Use the Contact page or email the club address in the footer. Parents can also contact the teacher coordinator.',
    },
  ],
  cta: {
    title: 'Ready to build something with us?',
    body: 'Applications are open to every secondary year group. Ask a question, or apply today.',
  },
}
