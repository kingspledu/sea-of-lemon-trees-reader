window.CHARACTER_DATA = {
  era: "1930–1931 Lemon Grove, Southern California",
  style: "Photorealistic 35mm Kodak film photography, natural warm golden-hour sunlight, authentic 1930s rural California wardrobe",
  heightSheets: [
    {
      id: "height_all_overview",
      title: "통합 키 비교 라인업 — 핵심 대표 10인 (좌→우 큰 순서)",
      path: "characters/height_sheets/height_all_overview.png",
      lineup: "Mr. Green (181cm) → Antonio (178cm) → Papá (176cm) → Mrs. Markland (166cm) → Dominga (162cm) → Mamá (160cm) → La Viuda Ramírez (152cm) → Roberto (148cm) → David (147cm) → Manuela (124cm)"
    },
    {
      id: "height_family_colonia",
      title: "알바레즈 가족 & 라 콜로니아 어른들 10인 키 비교 (좌→우 큰 순서)",
      path: "characters/height_sheets/height_family_colonia.png",
      lineup: "Antonio (178cm) → Papá (176cm) → Anastácio (175cm) → Tío Tiburcio (173cm) → Father Mesny (172cm) → Mercedes (163cm) → Mamá (160cm) → Beatrice (157cm) → La Viuda Ramírez (152cm) → Roberto (148cm)"
    },
    {
      id: "height_school_kids",
      title: "학교 어른들 & 아이들 전체 11인 키 비교 (좌→우 큰 순서 · p.30 Dominga–Manuela 키 차이 반영)",
      path: "characters/height_sheets/height_school_kids.png",
      lineup: "Mr. Green (181cm) → Mrs. Markland (166cm) → Dominga (162cm) → Carter (151cm) → Enrique (150cm) → Roberto (148cm) → David (147cm) → Socorro (147cm) → Mary (145cm) → Pancho (142cm) → Manuela (124cm)"
    }
  ],
  heightsCm: {
    mr_green: 181, antonio: 178, papa: 176, anastacio: 175, tio_tiburcio: 173, father_mesny: 172,
    mrs_markland: 166, mercedes: 163, dominga: 162, mama: 160, beatrice: 157, la_viuda_ramirez: 152,
    carter: 151, enrique: 150, roberto: 148, david: 147, socorro: 147, mary: 145, pancho: 142, manuela: 124
  },
  sheets: [
    { id: "char_sheet_01", title: "Sheet 1 — 알바레즈 핵심 가족 (Roberto, Mamá, Papá, Antonio)", path: "characters/sheets/char_sheet_01.png" },
    { id: "char_sheet_02", title: "Sheet 2 — 누나들 & 절친 (Mercedes, Beatrice, David, Carter)", path: "characters/sheets/char_sheet_02.png" },
    { id: "char_sheet_03", title: "Sheet 3 — 친구들 & 오클라호마 자매 (Pancho, Dominga, Manuela, Enrique)", path: "characters/sheets/char_sheet_03.png" },
    { id: "char_sheet_04", title: "Sheet 4 — 급우 & 학교 어른들 (Mary, Socorro, Mr. Green, Mrs. Markland)", path: "characters/sheets/char_sheet_04.png" },
    { id: "char_sheet_05", title: "Sheet 5 — 라 콜로니아 & 성당 어른들 (Father Mesny, Tío Tiburcio, Anastácio, La Viuda Ramírez)", path: "characters/sheets/char_sheet_05.png" }
  ],
  characters: [
    {
      id: "roberto",
      name: "Roberto Alvarez",
      role: "주인공 · 화자 (막내 el bebé)",
      group: "family",
      groupLabel: "알바레즈 가족",
      portrait: "characters/portraits/roberto.png",
      pages: [1, 10, 26, 43, 98, 100],
      evidence: "알바레즈 집의 막내(el bebé, p.10)이자 Lemon Grove Grammar School에 다니는 유일한 자녀. 셔츠 목깃이 꽉 낄 만큼 부쩍 자라는 중(p.26).",
      visual: "12세 멕시코계 미국인 소년. 따뜻한 갈색 피부, 살짝 헝클어진 짧은 검은 머리, 진지한 갈색 눈. 소매 걷은 1930년대 크림색 버튼업 셔츠와 멜빵 바지.",
      prompt: "Roberto Alvarez, 12-year-old Mexican-American boy in 1930s California, warm brown skin, short slightly tousled dark hair, earnest dark brown eyes, cream collared cotton button-up shirt with rolled sleeves, dark trousers with suspenders"
    },
    {
      id: "mama",
      name: "Mamá (Señora Alvarez)",
      role: "어머니",
      group: "family",
      groupLabel: "알바레즈 가족",
      portrait: "characters/portraits/mama.png",
      pages: [10, 15, 20, 26, 43, 61, 98],
      evidence: "빨래와 집안일을 이끌고(p.15), 입에 핀을 물고 로베르토의 포사다 요셉 옷을 손수 수선하는(p.43) 따뜻하면서도 단단한 어머니.",
      visual: "30대 후반~40대 초반 멕시코계 어머니. 뒤로 단정히 묶은 검은 머리, 다정하고 강단 있는 눈빛. 1930년대 잔꽃무늬 면 원피스 위에 밝은 앞치마.",
      prompt: "Mamá (Señora Alvarez), warm strong late-30s Mexican-American mother, dark hair neatly tied back in a low bun, gentle determined dark eyes, modest 1930s floral cotton dress with a clean light cotton apron"
    },
    {
      id: "papa",
      name: "Papá (Mr. Alvarez)",
      role: "아버지",
      group: "family",
      groupLabel: "알바레즈 가족",
      portrait: "characters/portraits/papa.png",
      pages: [22, 23, 26, 55, 57, 76, 91],
      evidence: "고된 노동으로 눈 밑에 연보라빛 회색 그늘이 드리워 있지만(p.22) 로베르토에게 다정한 미소와 윙크를 건네고(p.26), 신문을 아껴 읽는 아버지.",
      visual: "40대 초반 멕시코계 아버지. 햇볕에 그을린 피부, 짧은 검은 머리, 단정한 콧수염, 은은한 피로의 그늘과 따뜻한 미소. 낡은 1930년대 카키·블루 워크셔츠.",
      prompt: "Papá (Mr. Alvarez), early-40s Mexican-American father, sun-weathered brown skin, short dark hair, neat mustache, faint tired shadows under his eyes yet warm gentle smile, worn 1930s khaki-blue cotton work shirt"
    },
    {
      id: "antonio",
      name: "Antonio Alvarez",
      role: "형",
      group: "family",
      groupLabel: "알바레즈 가족",
      portrait: "characters/portraits/antonio.png",
      pages: [10, 22, 26, 43, 60, 91],
      evidence: "아버지 뒤를 따라 함께 일하고(p.22), 미사 전 화장실에서 오래 단장하며(p.26), 헌 천으로 구두를 닦는(p.60) 듬직한 형.",
      visual: "18세 멕시코계 청년. 로베르토보다 크고 다부진 체격, 단정히 빗어 넘긴 검은 머리, 반듯한 1930년대 버튼업 셔츠와 어두운 슬랙스.",
      prompt: "Antonio Alvarez, 18-year-old Mexican-American young man, taller broad-shouldered build, neatly combed dark hair, confident kind gaze, crisp 1930s button-up shirt and dark slacks"
    },
    {
      id: "mercedes",
      name: "Mercedes Alvarez",
      role: "큰누나",
      group: "family",
      groupLabel: "알바레즈 가족",
      portrait: "characters/portraits/mercedes.png",
      pages: [10, 15, 26, 60, 91],
      evidence: "어머니와 빨래를 널고(p.15), 미사 전 한쪽 신발을 찾으며(p.26), 부엌 식탁에서 천 조각으로 리본을 만드는(p.60) 큰누나.",
      visual: "16세 멕시코계 소녀. 긴 검은 머리를 면 리본으로 반묶음, 차분한 표정, 소박한 1930년대 파스텔 면 원피스.",
      prompt: "Mercedes Alvarez, 16-year-old Mexican-American teenage girl, long dark hair tied half-up with a simple cotton ribbon, gentle poised expression, modest 1930s pastel cotton day dress"
    },
    {
      id: "beatrice",
      name: "Beatrice Alvarez",
      role: "작은누나",
      group: "family",
      groupLabel: "알바레즈 가족",
      portrait: "characters/portraits/beatrice.png",
      pages: [10, 15, 26, 60, 91],
      evidence: "미사 준비 중 머리 컬이 풀렸다고 걱정하고(p.26), 언니와 함께 천 조각으로 리본을 만드는(p.60) 작은누나.",
      visual: "14세 멕시코계 소녀. 어깨 길이의 굵은 검은 컬 머리, 밝고 야무진 표정, 1930년대 잔무늬 면 원피스와 니트 카디건.",
      prompt: "Beatrice Alvarez, 14-year-old Mexican-American girl, shoulder-length dark curly hair, bright lively expression, modest 1930s patterned cotton dress and soft knit cardigan"
    },
    {
      id: "david",
      name: "David Ruiz",
      role: "가장 친한 친구 (Mr. Ruiz)",
      group: "friends",
      groupLabel: "절친 & 친구들",
      portrait: "characters/portraits/david.png",
      pages: [3, 8, 9, 28, 83, 94, 99],
      evidence: "형제가 아주 많고(p.9), St. Theresa 성당 문 앞에서 Father Mesny 곁에 서며(p.28), 학교와 마을에서 늘 로베르토 곁을 지키는 절친.",
      visual: "12세 멕시코계 소년. 마른 체형, 단정한 짧은 검은 머리, 사려 깊은 눈빛. 1930년대 체크 셔츠 위에 낡은 니트 조끼.",
      prompt: "David Ruiz, 12-year-old Mexican-American boy, slender build, neat short dark hair, thoughtful calm dark eyes, 1930s plaid collared shirt under a simple worn knit vest"
    },
    {
      id: "carter",
      name: "Carter",
      role: "친구 · 급우",
      group: "friends",
      groupLabel: "절친 & 친구들",
      portrait: "characters/portraits/carter.png",
      pages: [5, 8, 11, 61, 65, 99],
      evidence: "멕시코계지만 스페인어를 못해 로베르토가 통역해 주며(p.8), 공놀이를 좋아하는 활발한 친구.",
      visual: "12세 멕시코계 소년. 약간 곱슬기 있는 검은 머리, 장난기 넘치는 쾌활한 미소, 소매 걷은 1930년대 면 셔츠.",
      prompt: "Carter, lively 12-year-old Mexican-American boy, slightly wavy dark hair, playful friendly grin, 1930s rolled-sleeve cotton shirt and casual trousers"
    },
    {
      id: "pancho",
      name: "Pancho",
      role: "친구 · 급우",
      group: "friends",
      groupLabel: "절친 & 친구들",
      portrait: "characters/portraits/pancho.png",
      pages: [5, 8, 28, 35, 61, 67],
      evidence: "마을 소식을 빠르게 전하고(p.8), 술래잡기에서 '술래(It)'를 맡아 뛰어다니는(p.35) 명랑한 친구.",
      visual: "11세 멕시코계 소년. 둥글고 환하게 웃는 얼굴, 낡은 1930년대 트위드 뉴스보이 캡과 데님 멜빵바지.",
      prompt: "Pancho, cheerful 11-year-old Mexican-American boy, round friendly face with a big warm smile, worn 1930s tweed newsboy cap, cotton shirt and denim overalls"
    },
    {
      id: "dominga",
      name: "Dominga",
      role: "오클라호마에서 온 자매 (언니)",
      group: "friends",
      groupLabel: "절친 & 친구들",
      portrait: "characters/portraits/dominga.png",
      pages: [28, 30, 52, 64, 68, 80],
      evidence: "맑은 갈색 눈을 가졌으며(p.28), 또래보다 키가 크고 과묵해 신발을 내려다보곤 하는(p.30) 오클라호마 출신 언니.",
      visual: "14세 멕시코계 소녀. 또래보다 확연히 큰 키, 맑은 갈색 눈, 한 갈래로 길게 땋은 검은 머리, 빛바랜 1930년대 면 원피스.",
      prompt: "Dominga, noticeably tall slender 14-year-old Mexican-American girl from Oklahoma, clear expressive brown eyes, long dark hair in a single braid, quiet thoughtful gaze, faded 1930s cotton dress"
    },
    {
      id: "manuela",
      name: "Manuela",
      role: "오클라호마에서 온 자매 (동생)",
      group: "friends",
      groupLabel: "절친 & 친구들",
      portrait: "characters/portraits/manuela.png",
      pages: [28, 30, 35, 64, 68, 80],
      evidence: "까치발을 들어도 언니 Dominga 어깨에 겨우 닿는 작은 체구지만, 방울 같은 목소리로 당차게 대답하는(p.30) 동생.",
      visual: "8세 멕시코계 어린 소녀. 맑은 갈색 눈, 양갈래로 단정히 땋은 검은 머리, 밝고 당찬 표정, 소박한 1930년대 면 원피스.",
      prompt: "Manuela, petite 8-year-old Mexican-American little girl, clear bright brown eyes, dark hair in two neat braids, spirited cheerful expression, simple well-worn 1930s cotton dress"
    },
    {
      id: "enrique",
      name: "Enrique",
      role: "장난꾸러기 급우",
      group: "friends",
      groupLabel: "절친 & 친구들",
      portrait: "characters/portraits/enrique.png",
      pages: [3, 4],
      evidence: "Mrs. Markland에게 혼나고 쑥스러운 미소(sheepish smile)를 지으며 교장실로 천천히(s l o w l y) 걸어가는 급우(p.3).",
      visual: "12세 멕시코계 소년. 헝클어진 검은 머리, 장난스럽고 쑥스러운 미소, 살짝 구겨진 1930년대 학교 셔츠.",
      prompt: "Enrique, mischievous 12-year-old Mexican-American boy, messy dark hair, sheepish playful smile, slightly rumpled 1930s button-up school shirt"
    },
    {
      id: "mary",
      name: "Mary",
      role: "급우",
      group: "friends",
      groupLabel: "절친 & 친구들",
      portrait: "characters/portraits/mary.png",
      pages: [3, 40, 41, 45, 47],
      evidence: "교실 왼쪽에서 Socorro와 함께 손으로 웃음을 감추며(p.3), 라스 포사다스 행사에도 함께하는 또래 소녀.",
      visual: "12세 멕시코계 소녀. 짧은 단발 검은 머리, 온화한 미소, 칼라가 있는 1930년대 면 학교 원피스.",
      prompt: "Mary, 12-year-old Mexican-American girl, short bobbed dark hair, warm gentle smile, simple 1930s collared cotton school dress"
    },
    {
      id: "socorro",
      name: "Socorro",
      role: "급우 (Dominga·Manuela의 친척)",
      group: "friends",
      groupLabel: "절친 & 친구들",
      portrait: "characters/portraits/socorro.png",
      pages: [3, 8, 28, 29, 67],
      evidence: "Mary와 나란히 앉아 웃음을 감추고(p.3), 오클라호마에서 온 친척 자매(Dominga, Manuela)를 마을에 소개하는 급우(p.8, 28).",
      visual: "12세 멕시코계 소녀. 길게 땋은 검은 머리, 다정한 갈색 눈, 1930년대 줄무늬 면 학교 원피스.",
      prompt: "Socorro, 12-year-old Mexican-American girl, long braided dark hair, kind expressive dark eyes, modest 1930s striped cotton school dress"
    },
    {
      id: "mr_green",
      name: "Mr. Green",
      role: "Lemon Grove 초등학교 교장",
      group: "school",
      groupLabel: "학교 어른들",
      portrait: "characters/portraits/mr_green.png",
      pages: [3, 7, 82, 85, 97, 99, 100, 101],
      evidence: "폭풍우 같은 푸른 눈(blue eyes)과 윙팁 구두(wingtip shoes, p.100), 깊은 숨을 내쉬며 움츠러드는 어깨(p.101)가 인상적인 교장 선생님.",
      visual: "40대 후반 백인 남성 교장. 뚜렷한 푸른 눈, 정갈하게 빗은 회갈색 머리, 갈등과 무거움이 서린 표정, 1930년대 회색 울 정장과 넥타이.",
      prompt: "Mr. Green, late-40s white American male school principal in 1930s California, distinct stormy blue eyes, neatly parted graying-brown hair, conflicted serious expression, 1930s tailored gray wool suit, white shirt, dark tie, leather wingtip shoes"
    },
    {
      id: "mrs_markland",
      name: "Mrs. Markland",
      role: "담임 선생님",
      group: "school",
      groupLabel: "학교 어른들",
      portrait: "characters/portraits/mrs_markland.png",
      pages: [3, 4, 89],
      evidence: "나무 자(ruler)로 칠판을 '탁(thwaps)' 치며 엄격하게 교실을 통솔하는 담임 선생님(p.3).",
      visual: "40대 백인 여성 교사. 뒤로 단단히 올린 갈색 번 헤어, 엄격한 시선, 하이넥 흰 블라우스와 어두운 카디건, 손에 나무 자.",
      prompt: "Mrs. Markland, stern 40s white American female elementary schoolteacher in 1930s California, brown hair pulled tightly into a neat bun, serious strict gaze, high-collared white blouse and dark cardigan, holding a wooden classroom ruler"
    },
    {
      id: "father_mesny",
      name: "Father Mesny",
      role: "St. Theresa 성당 신부님",
      group: "colonia",
      groupLabel: "라 콜로니아 & 성당",
      portrait: "characters/portraits/father_mesny.png",
      pages: [8, 28, 32],
      evidence: "성당 안에 울려 퍼지는 목소리가 로베르토에게 편안함을 주며(p.8), 성당 입구에서 신도들을 맞이하는(p.28) 신부님.",
      visual: "50대 가톨릭 신부. 온화하고 인자한 얼굴, 흰 로만 칼라가 돋보이는 검은 사제복(cassock).",
      prompt: "Father Mesny, gentle 50s Catholic parish priest in 1930s California, kind weathered face, short graying hair, traditional black priest cassock with a crisp white Roman collar"
    },
    {
      id: "tio_tiburcio",
      name: "Tío Tiburcio",
      role: "삼촌",
      group: "colonia",
      groupLabel: "라 콜로니아 & 성당",
      portrait: "characters/portraits/tio_tiburcio.png",
      pages: [43, 57, 70, 84, 87, 88],
      evidence: "포사다, 크리스마스, 그리고 라 콜로니아 어른들의 중요한 모임마다 함께 자리하는 삼촌.",
      visual: "40대 후반 멕시코계 삼촌. 다부진 체격, 짙은 콧수염, 따뜻한 눈매, 1930년대 작업 셔츠·어두운 조끼와 낡은 페도라 모자.",
      prompt: "Tío Tiburcio, sturdy late-40s Mexican-American uncle, sun-tanned warm brown skin, thick dark mustache, warm steadfast eyes, 1930s cotton work shirt, dark vest, worn fedora hat"
    },
    {
      id: "anastacio",
      name: "Anastácio",
      role: "기타 치는 이웃 청년",
      group: "colonia",
      groupLabel: "라 콜로니아 & 성당",
      portrait: "characters/portraits/anastacio.png",
      pages: [43, 50, 57, 70, 72],
      evidence: "밤하늘 아래 기타 줄을 튕기며 피냐타 노래(¡No quiero oro, no quiero plata...)를 불러 주는 이웃(p.50).",
      visual: "20대 중반 멕시코계 청년. 짙은 웨이브 머리, 따뜻한 미소, 흰 셔츠와 어두운 조끼 차림으로 어쿠스틱 클래식 기타 연주.",
      prompt: "Anastácio, warm-smiling mid-20s Mexican-American young man, dark wavy hair, 1930s white cotton shirt and dark vest, holding and strumming a worn wooden acoustic classical guitar"
    },
    {
      id: "la_viuda_ramirez",
      name: "La Viuda Ramírez",
      role: "라 콜로니아의 할머니 (라미레스 미망인)",
      group: "colonia",
      groupLabel: "라 콜로니아 & 성당",
      portrait: "characters/portraits/la_viuda_ramirez.png",
      pages: [79, 93],
      evidence: "맑은 하늘을 보면서도 관절염 앓는 뼈로 폭풍이 다가옴을 느끼는(Lo siento en mis huesos, p.79) 지혜로운 어르신.",
      visual: "70대 멕시코계 할머니. 은발이 섞인 머리를 어두운 직조 레보소(rebozo) 숄로 감싸고, 깊은 주름과 지혜로운 눈빛, 어두운 긴 원피스.",
      prompt: "La Viuda Ramírez, wise dignified 70s Mexican-American grandmother, silver-streaked hair draped with a dark woven Mexican rebozo shawl, gentle deeply lined face and knowing dark eyes, dark modest 1930s long dress"
    }
  ]
};
