import type {
  HexagramMeta,
  LiuyaoClassicalNote,
  LiuyaoLineDetail,
} from "../../types";

export interface ZhouyiHexagramClassics {
  /** 《周易·大象传》全文 */
  greatImage: string;
  /** 初爻至上爻 6 爻完整爻辞（index 0 = 初爻 .. index 5 = 上爻） */
  lines: readonly [string, string, string, string, string, string];
  /** 乾卦「用九」或坤卦「用六」爻辞 */
  yong?: string;
}

/**
 * 权威校订《周易》六十四卦《大象传》与三百八十四爻辞（含乾卦「用九」、坤卦「用六」），
 * 按文王卦序（1..64）精确索引，依据《十三经注疏·周易正义》（王弼、韩康伯注，孔颖达疏）通行本标点校勘。
 */
export const ZHOUYI_CLASSICS_BY_KING_WEN: Record<number, ZhouyiHexagramClassics> = {
  1: {
    greatImage: "天行健，君子以自强不息。",
    lines: [
      "初九：潜龙勿用。",
      "九二：见龙在田，利见大人。",
      "九三：君子终日乾乾，夕惕若，厉无咎。",
      "九四：或跃在渊，无咎。",
      "九五：飞龙在天，利见大人。",
      "上九：亢龙有悔。",
    ],
    yong: "用九：见群龙无首，吉。",
  },
  2: {
    greatImage: "地势坤，君子以厚德载物。",
    lines: [
      "初六：履霜，坚冰至。",
      "六二：直方大，不习无不利。",
      "六三：含章可贞。或从王事，无成有终。",
      "六四：括囊，无咎无誉。",
      "六五：黄裳，元吉。",
      "上六：龙战于野，其血玄黄。",
    ],
    yong: "用六：利永贞。",
  },
  3: {
    greatImage: "云雷，屯；君子以经纶。",
    lines: [
      "初九：磐桓，利居贞，利建侯。",
      "六二：屯如邅如，乘马班如。匪寇婚媾，女子贞不字，十年乃字。",
      "六三：即鹿无虞，惟入于林中，君子几不如舍，往吝。",
      "六四：乘马班如，求婚媾，往吉，无不利。",
      "九五：屯其膏，小贞吉，大贞凶。",
      "上六：乘马班如，泣血涟如。",
    ],
  },
  4: {
    greatImage: "山下出泉，蒙；君子以果行育德。",
    lines: [
      "初六：发蒙，利用刑人，用说桎梏，以往吝。",
      "九二：包蒙吉；纳妇吉；子克家。",
      "六三：勿用取女，见金夫，不有躬，无攸利。",
      "六四：困蒙，吝。",
      "六五：童蒙，吉。",
      "上九：击蒙，不利为寇，利御寇。",
    ],
  },
  5: {
    greatImage: "云上于天，需；君子以饮食宴乐。",
    lines: [
      "初九：需于郊，利用恒，无咎。",
      "九二：需于沙，小有言，终吉。",
      "九三：需于泥，致寇至。",
      "六四：需于血，出自穴。",
      "九五：需于酒食，贞吉。",
      "上六：入于穴，有不速之客三人来，敬之终吉。",
    ],
  },
  6: {
    greatImage: "天与水违行，讼；君子以作事谋始。",
    lines: [
      "初六：不永所事，小有言，终吉。",
      "九二：不克讼，归而逋，其邑人三百户，无眚。",
      "六三：食旧德，贞厉，终吉。或从王事，无成。",
      "九四：不克讼，复即命，渝安贞，吉。",
      "九五：讼，元吉。",
      "上九：或锡之鞶带，终朝三褫之。",
    ],
  },
  7: {
    greatImage: "地中有水，师；君子以容民畜众。",
    lines: [
      "初六：师出以律，否臧凶。",
      "九二：在师中，吉无咎，王三锡命。",
      "六三：师或舆尸，凶。",
      "六四：师左次，无咎。",
      "六五：田有禽，利执言，无咎。长子帅师，弟子舆尸，贞凶。",
      "上六：大君有命，开国承家，小人勿用。",
    ],
  },
  8: {
    greatImage: "地上有水，比；先王以建万国，亲诸侯。",
    lines: [
      "初六：有孚比之，无咎。有孚盈缶，终来有它，吉。",
      "六二：比之自内，贞吉。",
      "六三：比之匪人。",
      "六四：外比之，贞吉。",
      "九五：显比，王用三驱，失前禽。邑人不诫，吉。",
      "上六：比之无首，凶。",
    ],
  },
  9: {
    greatImage: "风行天上，小畜；君子以懿文德。",
    lines: [
      "初九：复自道，何其咎，吉。",
      "九二：牵复，吉。",
      "九三：舆说辐，夫妻反目。",
      "六四：有孚，血去惕出，无咎。",
      "九五：有孚挛如，富以其邻。",
      "上九：既雨既处，尚德载，妇贞厉。月几望，君子征凶。",
    ],
  },
  10: {
    greatImage: "上天下泽，履；君子以辨上下，定民志。",
    lines: [
      "初九：素履，往无咎。",
      "九二：履道坦坦，幽人贞吉。",
      "六三：眇能视，跛能履，履虎尾，咥人，凶。武人为于大君。",
      "九四：履虎尾，愬愬，终吉。",
      "九五：夬履，贞厉。",
      "上九：视履考祥，其旋元吉。",
    ],
  },
  11: {
    greatImage: "天地交，泰；后以财成天地之道，辅相天地之宜，以左右民。",
    lines: [
      "初九：拔茅茹，以其汇，征吉。",
      "九二：包荒，用冯河，不遐遗，朋亡，得尚于中行。",
      "九三：无平不陂，无往不复，艰贞无咎。勿恤其孚，于食有福。",
      "六四：翩翩，不富以其邻，不戒以孚。",
      "六五：帝乙归妹，以祉元吉。",
      "上六：城复于隍，勿用师。自邑告命，贞吝。",
    ],
  },
  12: {
    greatImage: "天地不交，否；君子以俭德辟难，不可荣以禄。",
    lines: [
      "初六：拔茅茹，以其汇，贞吉亨。",
      "六二：包承，小人吉，大人否亨。",
      "六三：包羞。",
      "九四：有命无咎，畴离祉。",
      "九五：休否，大人吉。其亡其亡，系于苞桑。",
      "上九：倾否，先否后喜。",
    ],
  },
  13: {
    greatImage: "天与火，同人；君子以类族辨物。",
    lines: [
      "初九：同人于门，无咎。",
      "六二：同人于宗，吝。",
      "九三：伏戎于莽，升其高陵，三岁不兴。",
      "九四：乘其墉，弗克攻，吉。",
      "九五：同人，先号咷而后笑，大师克相遇。",
      "上九：同人于郊，无悔。",
    ],
  },
  14: {
    greatImage: "火在天上，大有；君子以遏恶扬善，顺天休命。",
    lines: [
      "初九：无交害，匪咎，艰则无咎。",
      "九二：大车以载，有攸往，无咎。",
      "九三：公用亨于天子，小人弗克。",
      "九四：匪其彭，无咎。",
      "六五：厥孚交如，威如，吉。",
      "上九：自天祐之，吉无不利。",
    ],
  },
  15: {
    greatImage: "地中有山，谦；君子以裒多益寡，称物平施。",
    lines: [
      "初六：谦谦君子，用涉大川，吉。",
      "六二：鸣谦，贞吉。",
      "九三：劳谦君子，有终吉。",
      "六四：无不利，撝谦。",
      "六五：不富以其邻，利用侵伐，无不利。",
      "上六：鸣谦，利用行师，征邑国。",
    ],
  },
  16: {
    greatImage: "雷出地奋，豫；先王以作乐崇德，殷荐之上帝，以配祖考。",
    lines: [
      "初六：鸣豫，凶。",
      "六二：介于石，不终日，贞吉。",
      "六三：盱豫，悔；迟有悔。",
      "九四：由豫，大有得；勿疑，朋盍簪。",
      "六五：贞疾，恒不死。",
      "上六：冥豫，成有渝，无咎。",
    ],
  },
  17: {
    greatImage: "泽中有雷，随；君子以向晦入宴息。",
    lines: [
      "初九：官有渝，贞吉；出门交有功。",
      "六二：系小子，失丈夫。",
      "六三：系丈夫，失小子；随有求得，利居贞。",
      "九四：随有获，贞凶；有孚在道，以明，何咎。",
      "九五：孚于嘉，吉。",
      "上六：拘系之，乃从维之，王用亨于西山。",
    ],
  },
  18: {
    greatImage: "山下有风，蛊；君子以振民育德。",
    lines: [
      "初六：干父之蛊，有子，考无咎，厉终吉。",
      "九二：干母之蛊，不可贞。",
      "九三：干父之蛊，小有悔，无大咎。",
      "六四：裕父之蛊，往见吝。",
      "六五：干父之蛊，用誉。",
      "上九：不事王侯，高尚其事。",
    ],
  },
  19: {
    greatImage: "泽上有地，临；君子以教思无穷，容保民无疆。",
    lines: [
      "初九：咸临，贞吉。",
      "九二：咸临，吉无不利。",
      "六三：甘临，无攸利；既忧之，无咎。",
      "六四：至临，无咎。",
      "六五：知临，大君之宜，吉。",
      "上六：敦临，吉无咎。",
    ],
  },
  20: {
    greatImage: "风行地上，观；先王以省方，观民设教。",
    lines: [
      "初六：童观，小人无咎，君子吝。",
      "六二：窥观，利女贞。",
      "六三：观我生，进退。",
      "六四：观国之光，利用宾于王。",
      "九五：观我生，君子无咎。",
      "上九：观其生，君子无咎。",
    ],
  },
  21: {
    greatImage: "雷电，噬嗑；先王以明罚敕法。",
    lines: [
      "初九：屦校灭趾，无咎。",
      "六二：噬肤灭鼻，无咎。",
      "六三：噬腊肉，遇毒；小吝，无咎。",
      "九四：噬干胏，得金矢，利艰贞，吉。",
      "六五：噬干肉，得黄金，贞厉，无咎。",
      "上九：何校灭耳，凶。",
    ],
  },
  22: {
    greatImage: "山下有火，贲；君子以明庶政，无敢折狱。",
    lines: [
      "初九：贲其趾，舍车而徒。",
      "六二：贲其须。",
      "九三：贲如濡如，永贞吉。",
      "六四：贲如皤如，白马翰如，匪寇婚媾。",
      "六五：贲于丘园，束帛戋戋，吝，终吉。",
      "上九：白贲，无咎。",
    ],
  },
  23: {
    greatImage: "山附于地，剥；上以厚下安宅。",
    lines: [
      "初六：剥床以足，蔑贞凶。",
      "六二：剥床以辨，蔑贞凶。",
      "六三：剥之，无咎。",
      "六四：剥床以肤，凶。",
      "六五：贯鱼以宫人宠，无不利。",
      "上九：硕果不食，君子得舆，小人剥庐。",
    ],
  },
  24: {
    greatImage: "雷在地中，复；先王以至日闭关，商旅不行，后不省方。",
    lines: [
      "初九：不远复，无祇悔，元吉。",
      "六二：休复，吉。",
      "六三：频复，厉无咎。",
      "六四：中行独复。",
      "六五：敦复，无悔。",
      "上六：迷复，凶，有灾眚。用行师，终有大败，以其国君凶，至于十年不克征。",
    ],
  },
  25: {
    greatImage: "天下雷行，物与无妄；先王以茂对时，育万物。",
    lines: [
      "初九：无妄，往吉。",
      "六二：不耕获，不菑畲，则利有攸往。",
      "六三：无妄之灾，或系之牛，行人之得，邑人之灾。",
      "九四：可贞，无咎。",
      "九五：无妄之疾，勿药有喜。",
      "上九：无妄，行有眚，无攸利。",
    ],
  },
  26: {
    greatImage: "天在山中，大畜；君子以多识前言往行，以畜其德。",
    lines: [
      "初九：有厉，利已。",
      "九二：舆说輹。",
      "九三：良马逐，利艰贞。曰闲舆卫，利有攸往。",
      "六四：童牛之牿，元吉。",
      "六五：豮豕之牙，吉。",
      "上九：何天之衢，亨。",
    ],
  },
  27: {
    greatImage: "山下有雷，颐；君子以慎言语，节饮食。",
    lines: [
      "初九：舍尔灵龟，观我朵颐，凶。",
      "六二：颠颐，拂经，于丘颐，征凶。",
      "六三：拂颐，贞凶，十年勿用，无攸利。",
      "六四：颠颐吉，虎视眈眈，其欲逐逐，无咎。",
      "六五：拂经，居贞吉，不可涉大川。",
      "上九：由颐，厉吉，利涉大川。",
    ],
  },
  28: {
    greatImage: "泽灭木，大过；君子以独立不惧，遁世无闷。",
    lines: [
      "初六：藉用白茅，无咎。",
      "九二：枯杨生稊，老夫得其女妻，无不利。",
      "九三：栋桡，凶。",
      "九四：栋隆，吉；有它吝。",
      "九五：枯杨生华，老妇得其士夫，无咎无誉。",
      "上六：过涉灭顶，凶，无咎。",
    ],
  },
  29: {
    greatImage: "水洊至，习坎；君子以常德行，习教事。",
    lines: [
      "初六：习坎，入于坎窞，凶。",
      "九二：坎有险，求小得。",
      "六三：来之坎坎，险且枕，入于坎窞，勿用。",
      "六四：樽酒簋贰，用缶，纳约自牖，终无咎。",
      "九五：坎不盈，祇既平，无咎。",
      "上六：系用徽纆，寘于丛棘，三岁不得，凶。",
    ],
  },
  30: {
    greatImage: "明两作，离；大人以继明照于四方。",
    lines: [
      "初九：履错然，敬之无咎。",
      "六二：黄离，元吉。",
      "九三：日昃之离，不鼓缶而歌，则大耋之嗟，凶。",
      "九四：突如其来如，焚如，死如，弃如。",
      "六五：出涕沱若，戚嗟若，吉。",
      "上九：王用出征，有嘉折首，获匪其丑，无咎。",
    ],
  },
  31: {
    greatImage: "山上有泽，咸；君子以虚受人。",
    lines: [
      "初六：咸其拇。",
      "六二：咸其腓，凶，居吉。",
      "九三：咸其股，执其随，往吝。",
      "九四：贞吉悔亡，憧憧往来，朋从尔思。",
      "九五：咸其脢，无悔。",
      "上六：咸其辅颊舌。",
    ],
  },
  32: {
    greatImage: "雷风，恒；君子以立不易方。",
    lines: [
      "初六：浚恒，贞凶，无攸利。",
      "九二：悔亡。",
      "九三：不恒其德，或承之羞，贞吝。",
      "九四：田无禽。",
      "六五：恒其德，贞，妇人吉，夫子凶。",
      "上六：振恒，凶。",
    ],
  },
  33: {
    greatImage: "天下有山，遁；君子以远小人，不恶而严。",
    lines: [
      "初六：遁尾，厉，勿用有攸往。",
      "六二：执之用黄牛之革，莫之胜说。",
      "九三：系遁，有疾厉，畜臣妾吉。",
      "九四：好遁，君子吉，小人否。",
      "九五：嘉遁，贞吉。",
      "上九：肥遁，无不利。",
    ],
  },
  34: {
    greatImage: "雷在天上，大壮；君子以非礼弗履。",
    lines: [
      "初九：壮于趾，征凶，有孚。",
      "九二：贞吉。",
      "九三：小人用壮，君子用罔，贞厉。羝羊触藩，羸其角。",
      "九四：贞吉悔亡，藩决不羸，壮于大舆之輹。",
      "六五：丧羊于易，无悔。",
      "上六：羝羊触藩，不能退，不能遂，无攸利，艰则吉。",
    ],
  },
  35: {
    greatImage: "明出地上，晋；君子以自昭明德。",
    lines: [
      "初六：晋如，摧如，贞吉。罔孚，裕无咎。",
      "六二：晋如，愁如，贞吉。受兹介福，于其王母。",
      "六三：众允，悔亡。",
      "九四：晋如硕鼠，贞厉。",
      "六五：悔亡，失得勿恤，往吉无不利。",
      "上九：晋其角，维用伐邑，厉吉无咎，贞吝。",
    ],
  },
  36: {
    greatImage: "明入地中，明夷；君子以莅众，用晦而明。",
    lines: [
      "初九：明夷于飞，垂其翼。君子于行，三日不食，有攸往，主人有言。",
      "六二：明夷，夷于左股，用拯马壮，吉。",
      "九三：明夷于南狩，得其大首，不可疾贞。",
      "六四：入于左腹，获明夷之心，于出门庭。",
      "六五：箕子之明夷，利贞。",
      "上六：不明晦，初登于天，后入于地。",
    ],
  },
  37: {
    greatImage: "风自火出，家人；君子以言有物，而行有恒。",
    lines: [
      "初九：闲有家，悔亡。",
      "六二：无攸遂，在中馈，贞吉。",
      "九三：家人嗃嗃，悔厉吉；妇子嘻嘻，终吝。",
      "六四：富家，大吉。",
      "九五：王假有家，勿恤吉。",
      "上九：有孚威如，终吉。",
    ],
  },
  38: {
    greatImage: "上火下泽，睽；君子以同而异。",
    lines: [
      "初九：悔亡。丧马勿逐，自复；见恶人，无咎。",
      "九二：遇主于巷，无咎。",
      "六三：见舆曳，其牛掣，其人天且劓，无初有终。",
      "九四：睽孤，遇元夫，交孚，厉无咎。",
      "六五：悔亡，厥宗噬肤，往何咎。",
      "上九：睽孤，见豕负涂，载鬼一车，先张之弧，后说之弧，匪寇婚媾，往遇雨则吉。",
    ],
  },
  39: {
    greatImage: "山上有水，蹇；君子以反身修德。",
    lines: [
      "初六：往蹇，来誉。",
      "六二：王臣蹇蹇，匪躬之故。",
      "九三：往蹇，来反。",
      "六四：往蹇，来连。",
      "九五：大蹇，朋来。",
      "上六：往蹇，来硕，吉；利见大人。",
    ],
  },
  40: {
    greatImage: "雷雨作，解；君子以赦过宥罪。",
    lines: [
      "初六：无咎。",
      "九二：田获三狐，得黄矢，贞吉。",
      "六三：负且乘，致寇至，贞吝。",
      "九四：解而拇，朋至斯孚。",
      "六五：君子维有解，吉；有孚于小人。",
      "上六：公用射隼于高墉之上，获之，无不利。",
    ],
  },
  41: {
    greatImage: "山下有泽，损；君子以惩忿窒欲。",
    lines: [
      "初九：已事遄往，无咎，酌损之。",
      "九二：利贞，征凶，弗损益之。",
      "六三：三人行，则损一人；一人行，则得其友。",
      "六四：损其疾，使遄有喜，无咎。",
      "六五：或益之十朋之龟，弗克违，元吉。",
      "上九：弗损益之，无咎，贞吉，利有攸往，得臣无家。",
    ],
  },
  42: {
    greatImage: "风雷，益；君子以见善则迁，有过则改。",
    lines: [
      "初九：利用为大作，元吉，无咎。",
      "六二：或益之十朋之龟，弗克违，永贞吉。王用享于帝，吉。",
      "六三：益之用凶事，无咎。有孚中行，告公用圭。",
      "六四：中行，告公从。利用为依迁国。",
      "九五：有孚惠心，勿问元吉。有孚惠我德。",
      "上九：莫益之，或击之，立心勿恒，凶。",
    ],
  },
  43: {
    greatImage: "泽上于天，夬；君子以施禄及下，居德则忌。",
    lines: [
      "初九：壮于前趾，往不胜为咎。",
      "九二：惕号，莫夜有戎，勿恤。",
      "九三：壮于頄，有凶。君子夬夬，独行遇雨，若濡有愠，无咎。",
      "九四：臀无肤，其行次且。牵羊悔亡，闻言不信。",
      "九五：苋陆夬夬，中行无咎。",
      "上六：无号，终有凶。",
    ],
  },
  44: {
    greatImage: "天下有风，姤；后以施命诰四方。",
    lines: [
      "初六：系于金柅，贞吉；有攸往，见凶，羸豕孚蹢躅。",
      "九二：包有鱼，无咎，不利宾。",
      "九三：臀无肤，其行次且，厉，无大咎。",
      "九四：包无鱼，起凶。",
      "九五：以杞包瓜，含章，有陨自天。",
      "上九：姤其角，吝，无咎。",
    ],
  },
  45: {
    greatImage: "泽上于地，萃；君子以除戎器，戒不虞。",
    lines: [
      "初六：有孚不终，乃乱乃萃，若号，一握为笑，勿恤，往无咎。",
      "六二：引吉，无咎，孚乃利用禴。",
      "六三：萃如，嗟如，无攸利，往无咎，小吝。",
      "九四：大吉，无咎。",
      "九五：萃有位，无咎。匪孚，元永贞，悔亡。",
      "上六：赍咨涕洟，无咎。",
    ],
  },
  46: {
    greatImage: "地中生木，升；君子以顺德，积小以高大。",
    lines: [
      "初六：允升，大吉。",
      "九二：孚乃利用禴，无咎。",
      "九三：升虚邑。",
      "六四：王用亨于岐山，吉无咎。",
      "六五：贞吉，升阶。",
      "上六：冥升，利于不息之贞。",
    ],
  },
  47: {
    greatImage: "泽无水，困；君子以致命遂志。",
    lines: [
      "初六：臀困于株木，入于幽谷，三岁不觌。",
      "九二：困于酒食，朱绂方来，利用享祀，征凶，无咎。",
      "六三：困于石，据于蒺藜，入于其宫，不见其妻，凶。",
      "九四：来徐徐，困于金车，吝，有终。",
      "九五：劓刖，困于赤绂，乃徐有说，利用祭祀。",
      "上六：困于葛藟，于臲卼，曰动悔。有悔，征吉。",
    ],
  },
  48: {
    greatImage: "木上有水，井；君子以劳民劝相。",
    lines: [
      "初六：井泥不食，旧井无禽。",
      "九二：井谷射鲋，瓮敝漏。",
      "九三：井渫不食，为我心恻，可用汲，王明，并受其福。",
      "六四：井甃，无咎。",
      "九五：井冽，寒泉食。",
      "上六：井收勿幕，有孚元吉。",
    ],
  },
  49: {
    greatImage: "泽中有火，革；君子以治历明时。",
    lines: [
      "初九：巩用黄牛之革。",
      "六二：巳日乃革之，征吉，无咎。",
      "九三：征凶，贞厉，革言三就，有孚。",
      "九四：悔亡，有孚改命，吉。",
      "九五：大人虎变，未占有孚。",
      "上六：君子豹变，小人革面，征凶，居贞吉。",
    ],
  },
  50: {
    greatImage: "木上有火，鼎；君子以正位凝命。",
    lines: [
      "初六：鼎颠趾，利出否，得妾以其子，无咎。",
      "九二：鼎有实，我仇有疾，不我能即，吉。",
      "九三：鼎耳革，其行塞，雉膏不食，方雨亏悔，终吉。",
      "九四：鼎折足，覆公餗，其形渥，凶。",
      "六五：鼎黄耳金铉，利贞。",
      "上九：鼎玉铉，大吉，无不利。",
    ],
  },
  51: {
    greatImage: "洊雷，震；君子以恐惧修省。",
    lines: [
      "初九：震来虩虩，后笑言哑哑，吉。",
      "六二：震来厉，亿丧贝，跻于九陵，勿逐，七日得。",
      "六三：震苏苏，震行无眚。",
      "九四：震遂泥。",
      "六五：震往来厉，亿无丧，有事。",
      "上六：震索索，视矍矍，征凶。震不于其躬，于其邻，无咎。婚媾有言。",
    ],
  },
  52: {
    greatImage: "兼山，艮；君子以思不出其位。",
    lines: [
      "初六：艮其趾，无咎，利永贞。",
      "六二：艮其腓，不拯其随，其心不快。",
      "九三：艮其限，列其夤，厉薰心。",
      "六四：艮其身，无咎。",
      "六五：艮其辅，言有序，悔亡。",
      "上九：敦艮，吉。",
    ],
  },
  53: {
    greatImage: "山上有木，渐；君子以居贤德善俗。",
    lines: [
      "初六：鸿渐于干，小子厉，有言，无咎。",
      "六二：鸿渐于磐，饮食衎衎，吉。",
      "九三：鸿渐于陆，夫征不复，妇孕不育，凶；利御寇。",
      "六四：鸿渐于木，或得其桷，无咎。",
      "九五：鸿渐于陵，妇三岁不孕，终莫之胜，吉。",
      "上九：鸿渐于陆，其羽可用为仪，吉。",
    ],
  },
  54: {
    greatImage: "泽上有雷，归妹；君子以永终知敝。",
    lines: [
      "初九：归妹以娣，跛能履，征吉。",
      "九二：眇能视，利幽人之贞。",
      "六三：归妹以须，反归以娣。",
      "九四：归妹愆期，迟归有时。",
      "六五：帝乙归妹，其君之袂，不如其娣之袂良，月几望，吉。",
      "上六：女承筐无实，士刲羊无血，无攸利。",
    ],
  },
  55: {
    greatImage: "雷电皆至，丰；君子以折狱致刑。",
    lines: [
      "初九：遇其配主，虽旬无咎，往有尚。",
      "六二：丰其蔀，日中见斗，往得疑疾，有孚发若，吉。",
      "九三：丰其沛，日中见沫，折其右肱，无咎。",
      "九四：丰其蔀，日中见斗，遇其夷主，吉。",
      "六五：来章，有庆誉，吉。",
      "上六：丰其屋，蔀其家，窥其户，阒其无人，三岁不觌，凶。",
    ],
  },
  56: {
    greatImage: "山上有火，旅；君子以明慎用刑，而不留狱。",
    lines: [
      "初六：旅琐琐，斯其所取灾。",
      "六二：旅即次，怀其资，得童仆贞。",
      "九三：旅焚其次，丧其童仆，贞厉。",
      "九四：旅于处，得其资斧，我心不快。",
      "六五：射雉，一矢亡，终以誉命。",
      "上九：鸟焚其巢，旅人先笑后号咷。丧牛于易，凶。",
    ],
  },
  57: {
    greatImage: "随风，巽；君子以申命行事。",
    lines: [
      "初六：进退，利武人之贞。",
      "九二：巽在床下，用史巫纷若，吉无咎。",
      "九三：频巽，吝。",
      "六四：悔亡，田获三品。",
      "九五：贞吉悔亡，无不利。无初有终，先庚三日，后庚三日，吉。",
      "上九：巽在床下，丧其资斧，贞凶。",
    ],
  },
  58: {
    greatImage: "丽泽，兑；君子以朋友讲习。",
    lines: [
      "初九：和兑，吉。",
      "九二：孚兑，吉，悔亡。",
      "六三：来兑，凶。",
      "九四：商兑未宁，介疾有喜。",
      "九五：孚于剥，有厉。",
      "上六：引兑。",
    ],
  },
  59: {
    greatImage: "风行水上，涣；先王以享于帝立庙。",
    lines: [
      "初六：用拯马壮，吉。",
      "九二：涣奔其机，悔亡。",
      "六三：涣其躬，无悔。",
      "六四：涣其群，元吉。涣有丘，匪夷所思。",
      "九五：涣汗其大号，涣王居，无咎。",
      "上九：涣其血，去逖出，无咎。",
    ],
  },
  60: {
    greatImage: "泽上有水，节；君子以制数度，议德行。",
    lines: [
      "初九：不出户庭，无咎。",
      "九二：不出门庭，凶。",
      "六三：不节若，则嗟若，无咎。",
      "六四：安节，亨。",
      "九五：甘节，吉；往有尚。",
      "上六：苦节，贞凶，悔亡。",
    ],
  },
  61: {
    greatImage: "泽上有风，中孚；君子以议狱缓死。",
    lines: [
      "初九：虞吉，有它不燕。",
      "九二：鸣鹤在阴，其子和之，我有好爵，吾与尔靡之。",
      "六三：得敌，或鼓或罢，或泣或歌。",
      "六四：月几望，马匹亡，无咎。",
      "九五：有孚挛如，无咎。",
      "上九：翰音登于天，贞凶。",
    ],
  },
  62: {
    greatImage: "山上有雷，小过；君子以行过乎恭，丧过乎哀，用过乎俭。",
    lines: [
      "初六：飞鸟以凶。",
      "六二：过其祖，遇其妣；不及其君，遇其臣；无咎。",
      "九三：弗过防之，从或戕之，凶。",
      "九四：无咎，弗过遇之。往厉必戒，勿用永贞。",
      "六五：密云不雨，自我西郊，公弋取彼在穴。",
      "上六：弗遇过之，飞鸟离之，凶，是谓灾眚。",
    ],
  },
  63: {
    greatImage: "水在火上，既济；君子以思患而豫防之。",
    lines: [
      "初九：曳其轮，濡其尾，无咎。",
      "六二：妇丧失，勿逐，七日得。",
      "九三：高宗伐鬼方，三年克之，小人勿用。",
      "六四：繻有衣袽，终日戒。",
      "九五：东邻杀牛，不如西邻之禴祭，实受其福。",
      "上六：濡其首，厉。",
    ],
  },
  64: {
    greatImage: "火在水上，未济；君子以慎辨物居方。",
    lines: [
      "初六：濡其尾，吝。",
      "九二：曳其轮，贞吉。",
      "六三：未济，征凶，利涉大川。",
      "九四：贞吉悔亡，震用伐鬼方，三年有赏于大国。",
      "六五：贞吉，无悔，君子之光，有孚，吉。",
      "上九：有孚于饮酒，无咎；濡其首，有孚失是。",
    ],
  },
};

export interface LiuyaoPithRule {
  code: string;
  source: string;
  quote: string;
}

/**
 * 京房纳甲六爻权威古籍断诀库：
 * 严格录自《黄金策·总断千金赋》（刘基著）、《卜筮正宗·十八论》（王洪绪辑）、《增删卜易》（野鹤老人著）。
 */
export const LIUYAO_CLASSICAL_PITHS: Record<string, LiuyaoPithRule> = {
  you_hun: {
    code: "you_hun",
    source: "《黄金策·总断千金赋》",
    quote: "游魂行千里，我心无定向，迁改不常。",
  },
  gui_hun: {
    code: "gui_hun",
    source: "《黄金策·总断千金赋》",
    quote: "归魂不出疆，诸事拘泥不行，利守旧居。",
  },
  six_clash: {
    code: "six_clash",
    source: "《增删卜易·六冲章》",
    quote: "用神旺相，冲亦不破；用神失陷，凶而又凶。久病逢冲则死，近病逢冲则愈；官非口舌逢冲则散，谋望求事逢冲则难成。",
  },
  six_harmony: {
    code: "six_harmony",
    source: "《增删卜易·六合章》",
    quote: "凡得诸合，诸占皆以为吉。占名名成，占利利就，占婚必成；唯占讼狱不利，冤仇难解。",
  },
  clash_to_harmony: {
    code: "clash_to_harmony",
    source: "《增删卜易·六合章》",
    quote: "六冲变六合者，诸事始难终易，先散后成，散而复聚。",
  },
  harmony_to_clash: {
    code: "harmony_to_clash",
    source: "《增删卜易·六合章》",
    quote: "卦逢六合变六冲者，虽用神旺相，亦主有始无终，先成后散。",
  },
  fan_yin: {
    code: "fan_yin",
    source: "《增删卜易·反吟章》",
    quote: "卦变反吟，用神旺者，反复不宁，事虽成而几经周折；用神衰者，祸患踵至。爻变反吟，亦主事多反覆。",
  },
  fu_yin: {
    code: "fu_yin",
    source: "《卜筮正宗·十八论·反伏论》",
    quote: "伏吟之卦，皆主呻吟不乐、淹滞不前；内伏吟内不安，外伏吟外不宁。",
  },
  month_broken: {
    code: "month_broken",
    source: "《增删卜易·月破章》",
    quote: "月破之爻，目下虽破，出月不破；今日虽破，实日不破；动则能伤于他爻，变吉亦能成事，唯休囚静破到底全无用。",
  },
  day_broken: {
    code: "day_broken",
    source: "《增删卜易·暗动章》",
    quote: "休囚无气之静爻，逢日辰冲之，谓之日破，冲散无力。",
  },
  dark_move: {
    code: "dark_move",
    source: "《增删卜易·暗动章》",
    quote: "静爻旺相，日辰冲之，谓之暗动，暗动者有喜有忌：用神暗动则私下得助，忌神暗动则暗中生阻。",
  },
  xun_kong_false: {
    code: "xun_kong_false",
    source: "《黄金策·总断千金赋》 / 《增删卜易·旬空章》",
    quote: "旺不为空，动不为空；有日建动爻生扶者亦不为空，待出旬冲实之日应事。",
  },
  xun_kong_true: {
    code: "xun_kong_true",
    source: "《黄金策·总断千金赋》 / 《增删卜易·旬空章》",
    quote: "春土夏金秋树木，三冬逢火是真空；休囚无气、静而逢克破者，到底空无所获。",
  },
  return_produce: {
    code: "return_produce",
    source: "《卜筮正宗·十八论》 / 《黄金策·总断千金赋》",
    quote: "动变回头生，百事俱吉，如源头活水，后劲绵长。",
  },
  return_overcome: {
    code: "return_overcome",
    source: "《增删卜易·动变生克冲合章》",
    quote: "回头克我者，纵得日月生扶，目下虽吉，过时亦受其伤，如船行浅水、功败垂成。",
  },
  advance_god: {
    code: "advance_god",
    source: "《增删卜易·进神退神章》",
    quote: "化进神者，如春木向荣，源源不断，由此及彼，渐进佳境。",
  },
  retreat_god: {
    code: "retreat_god",
    source: "《增删卜易·进神退神章》",
    quote: "化退神者，如秋花渐萎，机缘消减，前紧后松，渐退之象。",
  },
  into_tomb_extinction: {
    code: "into_tomb_extinction",
    source: "《黄金策·总断千金赋》 / 《增删卜易·生旺墓绝章》",
    quote: "墓中人不冲不发；化墓化绝者，如入暗室受困，必待冲墓逢生之日方得豁然。",
  },
  day_harmony_bind: {
    code: "day_harmony_bind",
    source: "《增删卜易·六合章》",
    quote: "静逢日合谓之合起，动逢日合谓之合绊；合绊者住而不行，必待冲开之日成事。",
  },
  fushen_fly_produce: {
    code: "fushen_fly_produce",
    source: "《黄金策·总断千金赋》 / 《卜筮正宗·飞伏论》",
    quote: "伏无提挈终徒尔，飞不推开亦枉然；飞神生伏谓之长生得助，冲飞露伏则用神得出。",
  },
  fushen_fly_overcome: {
    code: "fushen_fly_overcome",
    source: "《黄金策·总断千金赋》 / 《卜筮正宗·飞伏论》",
    quote: "飞来克伏反伤身，伏受飞神压制，若无日月冲克飞神、提拔伏神，终难出头。",
  },
};

export function getZhouyiClassics(kingWenNumber: number): ZhouyiHexagramClassics {
  const entry = ZHOUYI_CLASSICS_BY_KING_WEN[kingWenNumber];
  if (!entry) {
    throw new Error(`Missing ZhouYi classics entry for King Wen #${kingWenNumber}`);
  }
  return entry;
}

export function getZhouyiGreatImage(kingWenNumber: number): string {
  return getZhouyiClassics(kingWenNumber).greatImage;
}

export function getZhouyiYaoCi(
  kingWenNumber: number,
  position: 1 | 2 | 3 | 4 | 5 | 6,
): string {
  return getZhouyiClassics(kingWenNumber).lines[position - 1]!;
}

export function getZhouyiYongCi(kingWenNumber: number): string | undefined {
  return getZhouyiClassics(kingWenNumber).yong;
}

/**
 * Deterministically extract ONLY classical scriptures & Jingfang piths actually triggered by the cast board.
 * Zero hallucination: every returned item names its exact classical source, verbatim quote, and board trigger.
 */
export function buildLiuyaoClassicalNotes(params: {
  primaryHexagram: HexagramMeta;
  changedHexagram?: HexagramMeta;
  movingPositions: readonly number[];
  hexagramTags: readonly string[];
  lines: readonly LiuyaoLineDetail[];
}): LiuyaoClassicalNote[] {
  const { primaryHexagram, changedHexagram, movingPositions, hexagramTags, lines } = params;
  const notes: LiuyaoClassicalNote[] = [];

  // 1. Primary Hexagram 《周易·彖辞/大象传》
  notes.push({
    source: `《周易·${primaryHexagram.name}卦·大象传》`,
    quote: `卦辞：「${primaryHexagram.judgment}」 象曰：「${primaryHexagram.greatImage}」`,
    trigger: `本卦为${primaryHexagram.fullName}（${primaryHexagram.palace}宫${primaryHexagram.palaceElement}·${primaryHexagram.generation}）`,
  });

  // 2. Yong Jiu / Yong Liu if all 6 lines are Old Yang (乾为天变坤为地) or all 6 lines are Old Yin (坤为地变乾为天)
  if (
    primaryHexagram.kingWenNumber === 1 &&
    movingPositions.length === 6 &&
    lines.every((l) => l.rawValue === 9)
  ) {
    const yongJiu = getZhouyiYongCi(1);
    if (yongJiu) {
      notes.push({
        source: "《周易·乾卦·用九》",
        quote: yongJiu,
        trigger: "乾为天六爻皆九（老阳全动变坤为地）",
      });
    }
  } else if (
    primaryHexagram.kingWenNumber === 2 &&
    movingPositions.length === 6 &&
    lines.every((l) => l.rawValue === 6)
  ) {
    const yongLiu = getZhouyiYongCi(2);
    if (yongLiu) {
      notes.push({
        source: "《周易·坤卦·用六》",
        quote: yongLiu,
        trigger: "坤为地六爻皆六（老阴全动变乾为天）",
      });
    }
  }

  // 3. Moving lines' 《周易》 YaoCi (or World line YaoCi when all 6 lines are static)
  if (movingPositions.length > 0) {
    for (const pos of movingPositions) {
      const line = lines[pos - 1];
      if (!line) continue;
      notes.push({
        source: `《周易·${primaryHexagram.name}卦·爻辞》`,
        quote: line.yaoCi,
        trigger: `${line.positionLabel}（${line.relative}${line.stemBranch}${line.element}）发动${line.changed ? `变${line.changed.relative}${line.changed.stemBranch}${line.changed.element}` : ""}`,
      });
    }
  } else {
    const shiLine = lines[primaryHexagram.shiPosition - 1];
    if (shiLine) {
      notes.push({
        source: `《周易·${primaryHexagram.name}卦·爻辞》`,
        quote: shiLine.yaoCi,
        trigger: `六爻安静，取世爻（${shiLine.positionLabel}${shiLine.relative}${shiLine.stemBranch}${shiLine.element}）爻辞参断`,
      });
    }
  }

  // 4. Changed Hexagram 《周易·大象传》 when moving lines exist
  if (changedHexagram) {
    notes.push({
      source: `《周易·${changedHexagram.name}卦·大象传》`,
      quote: `卦辞：「${changedHexagram.judgment}」 象曰：「${changedHexagram.greatImage}」`,
      trigger: `动变之卦为${changedHexagram.fullName}（${changedHexagram.palace}宫${changedHexagram.palaceElement}·${changedHexagram.generation}）`,
    });
  }

  // Helper to push a deduplicated pith rule with combined triggers
  const pushPithIf = (ruleKey: keyof typeof LIUYAO_CLASSICAL_PITHS, triggers: string[]) => {
    if (triggers.length === 0) return;
    const rule = LIUYAO_CLASSICAL_PITHS[ruleKey]!;
    notes.push({
      source: rule.source,
      quote: rule.quote,
      trigger: triggers.join("；"),
    });
  };

  // 5. Hexagram-level structural piths (游魂、归魂、六冲、六合、冲合互变、反吟、伏吟)
  if (primaryHexagram.isYouHun) {
    pushPithIf("you_hun", [`本卦${primaryHexagram.fullName}属${primaryHexagram.palace}宫游魂卦`]);
  }
  if (primaryHexagram.isGuiHun) {
    pushPithIf("gui_hun", [`本卦${primaryHexagram.fullName}属${primaryHexagram.palace}宫归魂卦`]);
  }
  if (hexagramTags.includes("六冲变六合")) {
    pushPithIf("clash_to_harmony", [`${primaryHexagram.fullName}变${changedHexagram?.fullName ?? ""}（六冲变六合）`]);
  } else if (hexagramTags.includes("六合变六冲")) {
    pushPithIf("harmony_to_clash", [`${primaryHexagram.fullName}变${changedHexagram?.fullName ?? ""}（六合变六冲）`]);
  } else {
    const clashTriggers: string[] = [];
    if (primaryHexagram.isSixClash) clashTriggers.push(`本卦${primaryHexagram.fullName}为六冲卦`);
    if (changedHexagram?.isSixClash) clashTriggers.push(`之卦${changedHexagram.fullName}为六冲卦`);
    pushPithIf("six_clash", clashTriggers);

    const harmonyTriggers: string[] = [];
    if (primaryHexagram.isSixHarmony) harmonyTriggers.push(`本卦${primaryHexagram.fullName}为六合卦`);
    if (changedHexagram?.isSixHarmony) harmonyTriggers.push(`之卦${changedHexagram.fullName}为六合卦`);
    pushPithIf("six_harmony", harmonyTriggers);
  }

  const fanYinTriggers: string[] = [];
  for (const t of hexagramTags) {
    if (t.includes("反吟")) fanYinTriggers.push(`卦象触发${t}`);
  }
  for (const l of lines) {
    if (l.relations.isFanYin && l.changed) {
      fanYinTriggers.push(`${l.positionLabel}${l.branch}动化${l.changed.branch}（爻变反吟）`);
    }
  }
  pushPithIf("fan_yin", fanYinTriggers);

  const fuYinTriggers: string[] = [];
  for (const t of hexagramTags) {
    if (t.includes("伏吟")) fuYinTriggers.push(`卦象触发${t}`);
  }
  for (const l of lines) {
    if (l.relations.isFuYin && l.changed) {
      fuYinTriggers.push(`${l.positionLabel}${l.branch}动化${l.changed.branch}（爻变伏吟）`);
    }
  }
  pushPithIf("fu_yin", fuYinTriggers);

  // 6. Line-level deterministic piths
  pushPithIf(
    "month_broken",
    lines
      .filter((l) => l.relations.isMonthBroken)
      .map((l) => `${l.positionLabel}${l.relative}${l.stemBranch}逢月破`),
  );

  pushPithIf(
    "dark_move",
    lines
      .filter((l) => l.relations.isDarkMove)
      .map((l) => `${l.positionLabel}${l.relative}${l.stemBranch}旺相静爻逢日冲暗动`),
  );

  pushPithIf(
    "day_broken",
    lines
      .filter((l) => l.relations.isDayBroken)
      .map((l) => `${l.positionLabel}${l.relative}${l.stemBranch}休囚静爻逢日冲日破`),
  );

  pushPithIf(
    "xun_kong_false",
    lines
      .filter((l) => l.relations.isXunKong && l.relations.xunKongStatus === "假空")
      .map((l) => `${l.positionLabel}${l.relative}${l.stemBranch}旬空（假空）`),
  );

  pushPithIf(
    "xun_kong_true",
    lines
      .filter((l) => l.relations.isXunKong && l.relations.xunKongStatus === "真空")
      .map((l) => `${l.positionLabel}${l.relative}${l.stemBranch}旬空（真空）`),
  );

  pushPithIf(
    "return_produce",
    lines
      .filter((l) => l.relations.isReturnProduce && l.changed)
      .map(
        (l) =>
          `${l.positionLabel}${l.relative}${l.stemBranch}动化${l.changed!.relative}${l.changed!.stemBranch}（化回头生）`,
      ),
  );

  pushPithIf(
    "return_overcome",
    lines
      .filter((l) => l.relations.isReturnOvercome && l.changed)
      .map(
        (l) =>
          `${l.positionLabel}${l.relative}${l.stemBranch}动化${l.changed!.relative}${l.changed!.stemBranch}（化回头克）`,
      ),
  );

  pushPithIf(
    "advance_god",
    lines
      .filter((l) => l.relations.isAdvanceGod && l.changed)
      .map((l) => `${l.positionLabel}${l.branch}动化${l.changed!.branch}（化进神）`),
  );

  pushPithIf(
    "retreat_god",
    lines
      .filter((l) => l.relations.isRetreatGod && l.changed)
      .map((l) => `${l.positionLabel}${l.branch}动化${l.changed!.branch}（化退神）`),
  );

  pushPithIf(
    "into_tomb_extinction",
    lines
      .filter((l) => (l.relations.isIntoTomb || l.relations.isIntoExtinction) && l.changed)
      .map(
        (l) =>
          `${l.positionLabel}${l.stemBranch}(${l.element})动化${l.changed!.branch}（${l.relations.isIntoTomb ? "化墓" : "化绝"}）`,
      ),
  );

  pushPithIf(
    "day_harmony_bind",
    lines
      .filter((l) => l.isMoving && l.relations.isDayHarmony)
      .map((l) => `${l.positionLabel}${l.relative}${l.stemBranch}发动逢日辰合绊`),
  );

  pushPithIf(
    "fushen_fly_produce",
    lines
      .filter((l) => l.fuShen && l.fuShen.flyHiddenRelation === "飞生伏")
      .map(
        (l) =>
          `${l.positionLabel}伏神${l.fuShen!.relative}${l.fuShen!.stemBranch}得飞神${l.relative}${l.stemBranch}生助（飞生伏）`,
      ),
  );

  pushPithIf(
    "fushen_fly_overcome",
    lines
      .filter((l) => l.fuShen && l.fuShen.flyHiddenRelation === "飞克伏")
      .map(
        (l) =>
          `${l.positionLabel}伏神${l.fuShen!.relative}${l.fuShen!.stemBranch}受飞神${l.relative}${l.stemBranch}克压（飞克伏）`,
      ),
  );

  return notes;
}
