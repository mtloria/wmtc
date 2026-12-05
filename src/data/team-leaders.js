const teamLeaders = [
  {
    name: 'Caleb Kerr - Co-Founder, Director, and Athlete',
    image: 'caleb_kerr',
    description: 'Caleb is from Evansville, IN and ran for Purdue University from 2012 - 2016. He currently works as an Associate Director for Eli Lilly in Indianapolis. During his time at Purdue, especially his senior year, Caleb battled severe achilles pain that progressively slowed him down until graduation. After graduation, several months away from running, and two achilles surgeries, Caleb rejuvenated his running career while training in Indianapolis around his work hours. Over the last several years, he has focused on the marathon and now enjoys racing while balancing work and his husband/dad duties. Caleb lives in Zionsville, IN with his wife (and Purdue school record-holder in the mile) Katie Kerr and their son Michael.',
    prs: ['5K: 14:16', '10K: 29:04', 'Half Marathon: 1:04:36', 'Marathon: 2:14:50'],
    accomplishments: ['2x Olympic Marathon Trials Qualifier (2020 & 2024)', '4x USATF Indiana Long Distance Runner of the Year (2018, 2020-2022)', '2021 Drumstick Dash Champion', 'Has only been dropped by his wife in a workout once']
  },
  {
    name: 'David Evans - President, Coach, and Athlete',
    image: 'david_evans',
    description: 'David is from Westfield, IN and ran for the Club Cross Country & Track teams at Purdue University. David then coached said club teams from 2017 - 2020 until he moved to Michigan in support of his superstar wife, who is now a resident at the University of Michigan. He now works remotely as a Project Manager at Southwire Company.',
    prs: ['5K: 14:57', '8K: 24:42', 'Half Marathon: 1:08:46'],
    accomplishments: ['3 x NIRCA All American (2 x Track, 1 x XC) from 2015 - 2016', 'Coached Purdue to 2nd place at NIRCA XC National Championships for men (2019) and women (2018)', 'Married so high up he had to take the elevator']
  },
  {
    name: 'Jordan Kyle - Co-Founder, Director, and Athlete',
    image: 'jordan_kyle',
    description: 'Jordan grew up in Fishers, Indiana and ran for Hamilton Southeastern High School. He humbly maintains that it was his class that started the excellent distance running the state has seen from the Fishers / Hamilton Southern school districts. Jordan started college at Indiana University and then transferred to the University of Colorado for his last two years. After graduating, he lived and worked in Boulder, CO until 2013, when he moved back to Indiana for law school. He now works for Listrak, a digital marketing technology company based out of Lititz, PA. While he doesn\'t practice law, Jordan maintains his law license. When he\'s not working, training, or maintaining his house, Jordan serves as an executive board member for the Joseph Maley Foundation. Jordan lives in Carmel, IN. with his wife Audrey and daughter Lillian.',
    prs: ['3K: 8:08', '5K: 13:54', '10K: 28:56', 'Half Marathon: 1:04:07', 'Marathon: 2:16:51'],
    accomplishments: ['2 time Olympic Trials Marathon Qualifier (2016 & 2020)', '3 time NCAA Division I All-American', 'Finished within 1 minute of Tom Anderson at the 2017 Drumstick Dash']
  },
  {
    name: 'Conner Sandt - Content Creator and Athlete',
    image: 'conner_sandt',
    description: 'Conner is from Middlebury, IN and ran for the Club Cross Country & Track teams at Purdue University. Conner graduated in 2020 and now works as an Electrical Engineer in Royal Oak, MI. Outside of running, Conner has an obvious passion and talent for photography and art. He even designed the WMTC logo!',
    prs: ['5K: 15:14', '8K: 25:12 (XC)', 'Half Marathon: 1:10:13'],
    accomplishments: ['2 x NIRCA All-American (All XC) from 2018 - 2019', 'Only complained about every other workout last year'],
    archived: true,
  },
  {
    name: 'Abbey Warth - Social Media Coordinator and Athlete',
    image: 'abby_warth',
    description: 'Abbey is originally from Massillon, OH and ran track and cross country at Ohio Wesleyan University 2012-2016. Abbey moved to Florida in 2018 to attend PA school, briefly worked as a PA in Physical Medicine, and sweated more than she ever has in her entire life. Abbey relocated to Indianapolis in 2021 where she currently works as a Burn & Plastic Surgery PA at St. Vincent Hospital. A middle distance runner at heart, Abbey has enjoyed pushing herself to improve at the longer distances.',
    prs: ['1500m: 4:29', '5K: 17:19', '8K: 28:24', '10K: 36:16', 'Half Marathon: 1:19:41', 'Marathon: 2:53:47'],
    accomplishments: ['5x NCAA Division 3 qualifier in the 1500m and mile indoor/outdoor track (2014-2016)', 'Division 3 All-American in the 1500m (2015)']
  },
  {
    name: 'Max Runningen - Social Media Coordinator and Athlete',
    image: 'max_runningen',
    description: 'Max is from Noblesville, IN and ran for the Club Cross Country & Track teams at Purdue University. Max graduated in 2020 and now works as civil engineer at Christopher B. Burke Engineering in Indianapolis. Outside of running on the roads, Max enjoys twisting his ankle while trail running.',
    prs: ['5K: 15:27', '10K: 33:11', 'Half Marathon: 1:10:56', 'Marathon: 2:34:12'],
    accomplishments: ['2018 NIRCA All-American (Track)', 'The Indiana Pacers went undefeated (1-0) while Max was their team captain in 2019'],
    archived: true,
  },
  {
    name: 'Lucy Dobbs - Team Captain and Athlete',
    image: 'lucy_dobbs',
    description: 'Lucy lives in Indianapolis, Indiana and works as an associate Actuary with OneAmerica. She ran for the club Cross Country and Track teams at Purdue University, where she was an All-American as well as a National Champion in the 5K on the track.',
    prs: ['5K: 17:02', '10K: 34:48', 'Half Marathon: 1:15:05', 'Marathon: 2:32:38'],
    accomplishments: ['2019 NIRCA National Champion (Track 5K)', '2024 Olympic Marathon Trials Qualifier']
  },
  {
    name: 'Matt Loria - Web Developer and Athlete',
    image: 'matt_loria',
    description: 'Matt is originally from the Detroit, MI area and now lives in the Indianapolis area. He didn\'t run in high school; he was a soccer player before heading to Hanover College, where he primarily played Ultimate Frisbee. After graduating, Matt played elite-level Ultimate while also training in powerlifting and Olympic weightlifting. When the pandemic put Frisbee on hiatus, Matt discovered a passion for running, and his first major race was the 2021 Monumental Marathon. That marathon was supposed to be a one-and-done, but four more marathons later, it\'s safe to say it wasn\'t. Matt spent 11 years as a Software Engineer and Lead Software Engineer at SEP before moving into the role of People Development Partner, an in-house coach for SEP\'s employees. Outside of work and training, Matt built and maintains the WMTC website. He lives with his wife Chelsea, a Cardiac Surgeon at Community Hospital, and their German Shepherd, Ash.',
    prs: ['Mile: 5:24', '5K: 18:30', '10K: 39:01', '10 Mile: 1:03:34', 'Half Marathon: 1:27:29', 'Marathon: 3:08:30'],
    accomplishments: ['5x marathon finisher, starting with the 2021 Monumental Marathon', 'Member of the 1,000 lb club in powerlifting (Squat: 345, Bench: 225, Deadlift: 455)', '2021 Morse Lake Triathlon Fat Tire Division Winner, beating out 1 other competitor (his little brother)']
  },
];

export default teamLeaders;
