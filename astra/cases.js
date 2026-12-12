const CASES = [
  {
    "id": "moon-garden",
    "author": "Katia Gil Guzman / OpenAI",
    "source": "https://developers.openai.com/showcase/moon-garden",
    "ref": "https://threejs.cc/item/moon-garden-gpt-6-3-astra/",
    "live": "https://moon-garden.openai.chatgpt.site/",
    "image": "moon-garden.jpg",
    "cat": "scene",
    "title": [
      "月光机械花园",
      "Moon Garden"
    ],
    "intro": [
      "沿玻璃温室的小径靠近月轮。黄铜齿轮缓缓转动，带着金属花瓣逐层绽放。",
      "Step inside a moonlit glasshouse where brass mechanisms open rows of metal flowers."
    ],
    "prompts": [
      "用 Three.js 搭一座可步入的月夜玻璃花房。在长廊尽头放一轮月相仪，两侧的花用可独立转动的金属花瓣组成。让叶脉有细微磨痕，暖灯的倒影落在深色地砖上。\n\n先做一组能传动的黄铜齿轮。转动手柄时，根据齿数比带动不同的花依次开放，花开时飞出几只微亮的蛾。允许切换到近景观察传动，再退回人眼高度沿花径行走。倒转手柄时，花朵应按原路径闭合。",
      "Make a walkable glasshouse in Three.js under a night sky. Frame a lunar dial at the end of the path. Give individual metal petals their own pivots, lightly worn veins and reflected light on dark tiles.\n\nStart with a working brass gear train. Crank it to open flowers in sequence according to their gear ratios. Let glowing moths rise as the buds open. Switch between a close inspection and eye-level exploration. Reverse the crank to close each flower on the same path."
    ],
    "quote": "Build a beautifully art-directed miniature mechanical moon garden under glass."
  },
  {
    "id": "miso",
    "author": "@BLCNYY",
    "source": "https://x.com/BLCNYY/status/2131511491702518091",
    "ref": "https://skillry.dev/ai-videos/gpt-astra-6-3/blcnyy-518091",
    "live": "",
    "image": "miso.webp",
    "cat": "game",
    "title": [
      "橘猫的海港散步",
      "Miso at the Harbor"
    ],
    "intro": [
      "跟着橘猫从鱼市跳上红瓦屋顶。穿过摊位，沿着海风找到码头的小伙伴。",
      "Follow an orange cat from a fish market to red rooftops and meet the locals by the pier."
    ],
    "prompts": [
      "做一个猫咪视角的小型 3D 开放街区。以彩色遮阳棚、红瓦、白色灯塔和湛蓝海湾组成一座港口。将相机放到猫背略上方，让同一处广场有地面、雨棚和屋顶三条可走的路线。\n\n给橘猫设计踱步、起跳前压低身体、落地缓冲和歪头打招呼四组动作。尾巴随转弯保持平衡。安排一次帮同伴找回小鱼的短任务，用气味粒子引路。测试屋檐边缘、窄墙和从高处返回街道的路线，支持手柄或键盘。",
      "Build a compact 3D harbor seen from just above an orange cat’s back. Compose red roofs, striped awnings, a white lighthouse and a blue bay. Give the same square three routes along cobbles, canopies and rooftops.\n\nAnimate a stroll, a crouch before jumping, a soft landing and a tilted-head greeting. Counterbalance turns with the tail. Lead the cat to a friend’s missing fish with a faint scent trail. Test ledges, narrow walls and routes back down. Support keyboard or controller."
    ]
  },
  {
    "id": "chongqing",
    "author": "@mylifcc",
    "source": "https://x.com/mylifcc/status/2131479165413245259",
    "ref": "https://skillry.dev/ai-videos/gpt-astra-6-3/mylifcc-245259",
    "live": "",
    "image": "chongqing.webp",
    "cat": "tool",
    "title": [
      "山城魔方",
      "Chongqing Cube"
    ],
    "intro": [
      "把重庆装进 27 个可转动的街区。拧动一层，轻轨、江水与车流都要重新找路。",
      "Twist 27 miniature city blocks and watch Chongqing’s roads, trains and river reconnect."
    ],
    "prompts": [
      "把重庆的坡道、穿楼轻轨、洪崖洞和跨江红桥做成 3×3×3 的交互城市魔方。每个方块保留独立的建筑、道路端点和灯光。黑蓝色江面衬托细密的金色窗灯。\n\n拖动某一层旋转 90 度，松手吸附。转动前暂停跨界的列车和车辆，结束后根据相邻端点重新连接路径。断开的河道出现短瀑布。支持环绕观察、打乱、撤销与一键复原。连续旋转四次后检查道路能否完整接通。",
      "Turn Chongqing’s steep roads, cliffside buildings, rail line and red bridge into a 3×3×3 city puzzle. Give each block independent road sockets and golden windows over dark blue water.\n\nSnap layer turns to 90 degrees. Pause vehicles at seams, then reconnect paths by matching neighboring sockets. Let broken waterways spill over the edge. Include orbit, shuffle, undo and restore. Verify road continuity after four quarter turns."
    ]
  },
  {
    "id": "mirage-drift",
    "author": "Andriy Kulak",
    "source": "https://x.com/emergingbits/status/2131563498949763111",
    "ref": "https://threejs.cc/item/gpt63-mirage-drift/",
    "live": "https://mirage-drift.vercel.app/",
    "image": "mirage-drift.jpg",
    "cat": "game",
    "title": [
      "幻境漂流",
      "Mirage Drift"
    ],
    "intro": [
      "一只彩翼飞蛾飞过霓虹旅馆和巨型蘑菇。穿过光环，峡谷渐渐变成夜色。",
      "Fly a moth past neon motels and giant mushrooms as the canyon fades into night."
    ],
    "prompts": [
      "做一个第三人称滑翔游戏，让玩家操纵一只带眼斑的彩色飞蛾。以夕阳为方向，在紫红色峡谷中串起一条光环路线，依次经过公路旅馆、荧光菌林和悬空瀑布。\n\n让翅膀先于身体倾斜，转弯时保留少量惯性。穿过光环会短暂加速并奏响下一个和弦，连续通过五环触发夜景。用方向键或触控拖动控制飞行，偏离太远时给出回程引导。提供可重复挑战的计时模式。",
      "Make a third-person gliding game about a moth with patterned wings. Trace a sunset path through a magenta canyon with rings leading past a motel, luminous fungi and a suspended waterfall.\n\nBank the wings before the body follows. Each ring grants a short boost and plays the next chord. Five in a row bring on nightfall. Steer by dragging or using the arrow keys. Give lost players a route back and include a replayable time trial."
    ]
  },
  {
    "id": "alps",
    "author": "@mylesBaiM",
    "source": "https://x.com/mylesBaiM/status/2131539529534173449",
    "ref": "https://skillry.dev/ai-videos/gpt-astra-6-3/mylesbaim-173449",
    "live": "",
    "image": "alps.webp",
    "cat": "film",
    "title": [
      "车窗外的阿尔卑斯山",
      "The Alps by Rail"
    ],
    "intro": [
      "隔着列车窗框看雪峰和湖泊掠过。进入隧道时，玻璃上浮出车厢的倒影。",
      "See peaks and lakes slide past a train window. Inside a tunnel the glass turns into a mirror."
    ],
    "prompts": [
      "用代码做一段从列车座位向外看的 30 秒短片。固定深红窗帘与圆角窗框，窗外依次经过雪山村落、缆车、湖泊、灯塔和一小段隧道。场景用三维几何与程序材质搭建。\n\n让近处的栏杆快速掠过，中景房屋速度稍慢，远山几乎不动。隧道内压低外界亮度，让座椅与阅读灯的反射自然浮现。出洞时模拟短暂的曝光适应。用车轮节奏驱动轻微振动，交付能暂停和循环的网页。",
      "Code a 30-second view from a train seat. Keep a rounded frame and red curtains still while a snowy village, cable cars, lake, lighthouse and tunnel slide past. Build the landscape with geometry and procedural materials.\n\nWhisk a fence past the glass, move houses more slowly and barely shift the peaks. Let seat and lamp reflections emerge in the tunnel, then ease the exposure back into daylight. Add subtle track vibration and deliver a page with pause and loop controls."
    ]
  },
  {
    "id": "koharu-village",
    "author": "Paarangat",
    "source": "https://x.com/paarangatrai/status/2131496015996019057",
    "ref": "https://threejs.cc/item/gpt63-koharu-village/",
    "live": "https://koharu-village.pages.dev/",
    "image": "koharu-village.jpg",
    "cat": "scene",
    "title": [
      "小春村",
      "Koharu Village"
    ],
    "intro": [
      "穿过樱花下的木桥，逛茶屋、拜访村民。沿途的红灯笼一直引向山脚。",
      "Cross a cherry-lined bridge and follow red lanterns through a village of tea houses."
    ],
    "prompts": [
      "用低多边形模型做一个能步行探索的春日村庄。浅溪从木桥下流过，茶屋与小院错落在石板路两侧，远山露出一点雪顶。让一阵风带起花瓣，吹过挂在屋檐的布帘。\n\n第三人称跟随角色，拖动旋转视角。让三个村民各讲一条线索，串成寻找走失小猫的散步路线。靠近时才出现对话提示，走远后允许继续。处理好桥面碰撞、房屋遮挡和返回出生点的操作。",
      "Model a spring village for a low-poly walking tour. A shallow stream runs under a wooden bridge. Set tea houses and gardens along a stone path with a snowy peak in the distance. Send a gust through petals and shop curtains.\n\nFollow the visitor in third person and rotate by dragging. Have three villagers offer clues to a missing kitten. Show dialogue only nearby and let visitors resume later. Test bridge collisions, walls blocking the camera and the return to the start."
    ]
  },
  {
    "id": "glass-armonica",
    "image": "glass-armonica.jpg",
    "author": "Katia Gil Guzman / OpenAI",
    "source": "https://developers.openai.com/showcase/glass-armonica",
    "ref": "",
    "live": "https://glass-armonica.openai.chatgpt.site/",
    "cat": "tool",
    "title": [
      "玻璃琴 · 指尖旋律",
      "Glass Armonica"
    ],
    "intro": [
      "轻触旋转的玻璃碗，看水纹随音高起伏。录下一小段旋律，让光和声音循环。",
      "Play a row of spinning glass bowls, then loop the melody and watch the ripples return."
    ],
    "prompts": [
      "制作一件可用触摸和键盘演奏的虚拟玻璃琴。将大小递减的玻璃碗装在同一根黄铜轴上。用深蓝背景、色散边缘和细高光表现转动中的薄玻璃，琴身始终占据画面中心。\n\n用 Web Audio 合成带缓慢起音和长余韵的音色。手指按下时碗沿泛起细波纹，振幅跟随音量衰减。支持多点触控、录制、停止、循环与清空。按音频时钟记录演奏，连续循环十次后检查光效和音符是否仍然同步。",
      "Create a playable glass armonica for fingers and keyboard. Mount graduated bowls on a brass spindle against dark blue. Thin highlights and spectral edges should reveal the turning glass. Keep the instrument centered.\n\nUse Web Audio to synthesize a slow attack and lingering release. Ripples on each rim should follow the note envelope. Add chords, record, stop, loop and clear. Schedule events on the audio clock and test that light stays in sync after ten loops."
    ],
    "quote": "Create a playable kinetic glass armonica."
  },
  {
    "id": "keyboard-skies",
    "author": "Kevin Ngo",
    "source": "https://x.com/kevin_t_ngo/status/2131588668800565550",
    "ref": "https://threejs.cc/item/gpt63-keyboard-skies/",
    "live": "https://kevintngo.github.io/keyboard-skies/",
    "image": "keyboard-skies.jpg",
    "cat": "game",
    "title": [
      "云端键盘跑酷",
      "Keyboard Skies"
    ],
    "intro": [
      "一排排键帽拼成云上跑道。跟着兔子跨过空隙，踩下的按键会弹回来。",
      "Help a rabbit hop across spring-loaded keys on a keyboard suspended above the clouds."
    ],
    "prompts": [
      "做一款以巨大键盘为跑道的 3D 跑酷游戏。让戴护目镜的小兔向前奔跑，空中有热气球和软糖色的云。键帽被踩下后回弹，空格键是一块能跳得更远的跳板。\n\n左右换道，点击或按空格跳跃，长按可短暂放慢时间。根据速度和跳跃抛物线计算下一排空隙，保证至少有一条可走的路。每轮结束显示距离、最佳成绩与重玩按钮。交付键盘和触屏都能玩的版本。",
      "Create a 3D runner on an oversized floating keyboard. A rabbit in goggles races past balloons and candy-colored clouds. Keys spring back underfoot and the long space bar acts as a trampoline.\n\nChange lanes left and right, jump with a tap or space and hold to slow time briefly. Calculate gaps from speed and jump arc so at least one route stays open. Show distance, best score and replay after each run. Support touch and keyboard."
    ]
  },
  {
    "id": "wave-lab",
    "author": "Kairo Solo",
    "source": "https://x.com/itsKairoSolo/status/2131600207611916677",
    "ref": "https://threejs.cc/item/gpt63-wave-lab/",
    "live": "https://astra-wave-lab.kairosolo.chatgpt.site/",
    "image": "wave-lab.jpg",
    "cat": "tool",
    "title": [
      "逐浪 · 海浪实验室",
      "Wave Lab"
    ],
    "intro": [
      "一艘科考船从平静海面驶入三十米巨浪。拖动滑杆，从侧面观察船身如何随波起伏。",
      "Raise the swell beneath a research vessel and compare how the hull pitches and rolls."
    ],
    "prompts": [
      "用 WebGL 做一个实时海浪实验。主体是一艘橙白相间的科考船，从侧后方看过去，远处是低压云层。叠加不同方向和波长的波，浪尖破碎时再出现白沫。\n\n在船首、船尾和左右舷采样同一个波面，计算船体升沉、俯仰与横摇，加阻尼避免跳动。给出 0 到 30 米浪高滑杆、周期调节、暂停和侧视按钮。在画面下方同步显示浪高和倾角。分别用平水、小浪和大浪检查船体与水面的接触。",
      "Create a WebGL wave lab around an orange and white research vessel under storm clouds. Layer waves of different lengths and directions. Add foam only along breaking crests.\n\nSample the same surface at the bow, stern, port and starboard points to drive damped heave, pitch and roll. Add a 0–30 m wave height slider, period control, pause and side view. Plot height and angle together. Check the hull against flat water, a small swell and a large wave."
    ]
  },
  {
    "id": "rain-ride",
    "author": "@Densitylucky",
    "source": "https://x.com/Densitylucky/status/2131481879480340545",
    "ref": "https://skillry.dev/ai-videos/gpt-astra-6-3/densitylucky-340545",
    "live": "",
    "image": "rain-ride.webp",
    "cat": "film",
    "title": [
      "雨夜骑行的鹈鹕",
      "Pelican in the Rain"
    ],
    "intro": [
      "红围巾迎风飞起，车轮碾过蓝色倒影。雨中的鹈鹕和单车全由代码驱动。",
      "A red scarf flutters above wet asphalt while bicycle wheels cut through reflections."
    ],
    "prompts": [
      "用 WebGPU 编写一段 25 秒的实时 3D 短片。白色鹈鹕系着红围巾，骑一辆青绿色单车穿过雨夜的滨水步道。让路灯的金色倒影在蓝灰路面上断成细碎光带。\n\n先用侧向跟拍交代角色，再贴近车轮看雨水飞溅，最后绕到前侧看围巾掠过镜头。脚掌锁定脚踏，车轮转速匹配地面速度，围巾的滞后随加速变化。用程序合成雨声和链条声。提供可重播的网页与静音开关。",
      "Write a 25-second WebGPU film of a white pelican in a red scarf cycling a teal bicycle along a rainy waterfront. Break golden streetlight reflections into streaks on blue-gray asphalt.\n\nTrack in profile, cut close to spray from the tires, then move ahead as the scarf crosses the lens. Lock feet to pedals, match wheel speed to travel and let the cloth lag under acceleration. Synthesize rain and chain sounds. Deliver a replayable web scene with mute."
    ]
  },
  {
    "id": "halation-junction",
    "author": "Ishu Agrawal",
    "source": "https://x.com/ishuagra02/status/2131529464366710897",
    "ref": "https://threejs.cc/item/gpt63-halation-junction/",
    "live": "https://beyond-the-spiderverse.vercel.app/",
    "image": "halation-junction.jpg",
    "cat": "scene",
    "title": [
      "霓虹交汇处",
      "Halation Junction"
    ],
    "intro": [
      "雨后的高架桥下，霓虹灯照亮路面。绕过停在街角的机车，走进漫画街区。",
      "Explore a rain-soaked comic-book city lit by neon billboards under an elevated road."
    ],
    "prompts": [
      "构建一个可以第一人称漫游的原创漫画街区。黄昏时从高架桥底开始，前景停着一辆复古机车，远处是暖橙色天际线。用青紫霓虹、网点阴影和细描边统一画面，为商铺设计虚构招牌。\n\n水洼只映出邻近灯牌，车流经过时带动光斑移动。规划一条从车站到屋顶的短路线，沿路能切换晴雨和日夜。支持键鼠与触控，提供关闭闪烁和降低动态效果的选项。",
      "Build an original comic-book city for a first-person walk. Start beneath an elevated road at dusk with a parked motorbike and orange skyline. Use violet and cyan neon, halftone shadows, thin contours and invented shop signs.\n\nLimit puddle reflections to nearby signs. Move highlights as traffic passes. Lay out a short walk from a station to a roof with rain and daylight controls. Include touch and keyboard navigation and a reduced-motion option without flashing lights."
    ]
  },
  {
    "id": "duck-simulator",
    "author": "Mert Can Demir",
    "source": "https://x.com/validatedev/status/2131542126462751098",
    "ref": "https://threejs.cc/item/gpt63-duck-simulator/",
    "live": "https://ducksphere.com/game/duck-simulator",
    "image": "duck-simulator.jpg",
    "cat": "game",
    "title": [
      "鸭子模拟器",
      "Duck Simulator"
    ],
    "intro": [
      "夕阳照进睡莲池，小白鸭从木屋旁游过。除了潜水和拍翅，它还会打电话给同伴。",
      "Paddle through sunset lilies, dive for a moment or call another duck on a tiny phone."
    ],
    "prompts": [
      "做一个以小白鸭为主角的低多边形 3D 池塘生活游戏。视线贴近水面，晚霞映在木屋和睡莲之间。划水时双脚交替，身后留下渐弱的 V 形波纹，靠近荷叶时把它轻轻推开。\n\n设计潜水找种子、上岸甩水和给朋友打电话三个小任务。接通后对方嘎嘎叫两声就挂断。用一部可收起的小手机显示任务，其他时候尽量不遮挡画面。键盘、触控均可完成全部任务并重新游玩。",
      "Make a low-poly pond game about a small white duck. Keep the lens near sunset reflections between lily pads and a wooden cabin. Alternate paddling feet, trail a fading V-shaped wake and nudge floating leaves aside.\n\nGive the duck three errands. Dive for seeds, shake off water on the bank and call a friend who quacks twice and hangs up. Put the checklist on a little phone that folds away. Let players finish and restart using a keyboard or touch."
    ]
  },
  {
    "id": "jewel",
    "author": "@HarshithLucky3",
    "source": "https://x.com/HarshithLucky3/status/2131504703234338879",
    "ref": "https://skillry.dev/ai-videos/gpt-astra-6-3/harshithlucky3-338879",
    "live": "",
    "image": "jewel.webp",
    "cat": "scene",
    "title": [
      "星耀樟宜 · 像素雨瀑",
      "Jewel Changi in Voxels"
    ],
    "intro": [
      "玻璃穹顶下，彩色雨瀑落向层层绿植。轨道列车绕过中庭，穿过体素森林。",
      "A luminous waterfall meets terraced gardens and a passing train beneath a voxel dome."
    ],
    "prompts": [
      "用体素搭建新加坡星耀樟宜的剖面模型。切开临近观众的四分之一穹顶，露出环形步道、梯田式花园和从顶部倾泻的雨瀑。保持体素尺寸一致，用明度区分玻璃、石材与树冠。\n\n让列车沿高架轨道穿过中庭，在瀑布经过时切换灯光。用分层粒子表现水流、底部雾气与水面波纹。相机从完整穹顶缓慢推进至列车高度。允许暂停、手动旋转和还原镜头，重复方块用实例绘制。",
      "Build a voxel cutaway of Jewel Changi in Singapore. Open one quadrant of the dome to reveal terraces, circular paths and a waterfall from the roof. Keep the voxel size consistent and separate glass, stone and plants by value.\n\nAnimate a train across the atrium and change the light as it passes the falls. Layer falling water, mist and ripples. Move from a wide dome view to train height. Support pause, orbit and camera reset. Instance repeated blocks."
    ]
  },
  {
    "id": "serra-do-sol",
    "author": "Viktor Kav",
    "source": "https://x.com/heydengai/status/2131567439930679429",
    "ref": "https://threejs.cc/item/gpt63-serra-do-sol/",
    "live": "https://viktorkav.com.br/apoio/uno-com-escada/astra-6-3/",
    "image": "serra-do-sol.jpg",
    "cat": "game",
    "title": [
      "太阳山赛道 · 1996 Uno",
      "Serra do Sol · 1996 Uno"
    ],
    "intro": [
      "车顶绑着梯子的小车开上山道。过弯时听引擎换挡，试着刷新单圈成绩。",
      "Take a hatchback with a ladder on its roof around a hillside circuit and chase a faster lap."
    ],
    "prompts": [
      "写一个浏览器 3D 计时赛。主角是一辆九十年代方形白色小车，车顶绑一把铝梯。设计长直道、连续弯道和一处有坡度的发卡弯，用护栏和红白路肩提示路线。\n\n实现带惯性的油门、刹车和回正。车身过弯轻微侧倾，换挡时让合成引擎声同步降调。保留小地图、速度和圈时。必须依次通过检查点才算一圈，记录个人最快成绩。支持方向键驾驶、重置和触屏按钮。",
      "Build a browser time trial starring a boxy white 1990s hatchback carrying an aluminum ladder. Design a straight, linked bends and a banked hairpin with guardrails and striped curbs.\n\nEase throttle, braking and self-centering. Add subtle body roll and drop the synthesized engine pitch on each upshift. Show a minimap, speed and lap timer. Require checkpoints in sequence and save a personal best. Include arrow keys, touch controls and reset."
    ]
  },
  {
    "id": "guizang-isle",
    "author": "歸藏",
    "source": "https://x.com/op7418/status/2131590027503436112",
    "ref": "https://threejs.cc/item/gpt63-guizang-isle/",
    "live": "https://guizang-isle.op7418.chatgpt.site/",
    "image": "guizang-isle.jpg",
    "cat": "scene",
    "title": [
      "浮生一隅",
      "An Island in the Clouds"
    ],
    "intro": [
      "云海里浮着一座小岛，松枝遮住半边亭檐。轻触岛上的景物，看山色从春绿变到冬雪。",
      "A pavilion above a sea of clouds. Touch the pines and birds as the island changes season."
    ],
    "prompts": [
      "用 Three.js 做一座可以把玩的中式浮岛。镜头略微俯视，让弯曲的松枝从左侧伸向亭顶，青石阶从近处水边一路通到亭中。山石有湿润的层理，云气绕过岛底，远处留大块青蓝色空白。\n\n用代码生成树、瓦片和山石。点松树落下一阵松针，点檐角惊起白鸟，点水面扩散涟漪。让四季切换同时影响树叶、雾色和积雪，保持镜头位置不变。支持单指旋转、双指缩放和一键复位，交付可运行的网页。",
      "Build a miniature floating island in Three.js. Frame a pavilion from slightly above, with a pine leaning over the roof and stone steps curving up from the water. Leave blue air around the island. Model layered wet rock, roof tiles and branches in code.\n\nTap the pine to shake loose needles, the eaves to startle birds and the water to make ripples. Blend foliage, fog and snow across four seasons without moving the camera. Deliver a working page with drag, pinch and reset controls."
    ]
  },
  {
    "id": "bay-shelf-configurator",
    "author": "Matias Castello / OpenAI",
    "source": "https://developers.openai.com/showcase/bay",
    "ref": "https://threejs.cc/item/bay-shelf-configurator-gpt-6-3-astra/",
    "live": "https://bay.openai.chatgpt.site/",
    "image": "bay-shelf-configurator.jpg",
    "cat": "tool",
    "title": [
      "BAY · 模块书架配置器",
      "Bay · Shelf Configurator"
    ],
    "intro": [
      "转动书架，试试不同的门板和饰面。层高、柜宽与配色会实时反映到模型上。",
      "Adjust the width, doors and finish of a modular shelving system in a live 3D view."
    ],
    "prompts": [
      "为一套模块钢制书架做 3D 选配页。默认展示三段错落的群青色搁架，用暖黄小灯和几本书交代尺度。浅色影棚占左侧，右边留给尺寸、层数和五种饰面选择。\n\n每次修改参数都重新计算隔板间距、门轴位置、尺寸线和示例报价。允许拖动转向、点开柜门、切换成矮柜，并在本地保存多种方案。窄屏将控件移到底部，验证最大最小尺寸下的门板不会互相穿插。",
      "Design a 3D configurator for modular steel shelves. Start with three stepped blue sections, a small yellow lamp and a few books for scale. Place the model in a light studio with dimensions, level count and five finishes to the right.\n\nRecalculate shelf spacing, hinges, dimension lines and an illustrative price as values change. Allow orbit, opening doors, a low cabinet layout and local saves. Move controls below the model on mobile. Check door clearance at both size limits."
    ],
    "quote": "Use image generation to explore a product page for Bay, a modular shelving system."
  },
  {
    "id": "duskward",
    "author": "Mohamed Ashraf",
    "source": "https://x.com/MohammedAshraf/status/2131510340601233874",
    "ref": "https://threejs.cc/item/gpt63-duskward/",
    "live": "https://duskward-3js.vercel.app/",
    "image": "duskward.jpg",
    "cat": "game",
    "title": [
      "暮卫 · 余烬守卫",
      "Duskward"
    ],
    "intro": [
      "守卫在火光中现身。创作者沿用早期角色，用 Astra 重做了交锋动作、运镜、特效和音乐。",
      "The creator kept the earlier characters and reworked the combat, camera, effects and music with Astra."
    ],
    "prompts": [
      "做一款原创的第三人称守卫挑战游戏。场景是一座被火盆照亮的圆形石厅，玩家面对一尊由余烬唤醒的巨大石像。石像踏地时产生一圈扩散的光波，玩家要算准时机跳过光波，再去点亮地上的符文。\n\n设计三个阶段，从单次震荡过渡到连续波纹。让石像的重心变化预告动作，落脚时短暂震动镜头，火星和低音与落点同步。转身时相机平滑跟随并保持双方入镜。提供练习、重新挑战和关闭震动的选项，验证胜负判定和重新开始。",
      "Build an original third-person guardian challenge in a circular stone hall lit by braziers. A giant statue wakes in a cloud of embers. Each step sends a ring of light across the floor. Jump over the wave, then light the runes on the stone.\n\nProgress from single pulses to overlapping rings in three phases. Signal each step with a shift of weight. Synchronize camera shake, sparks and bass with the landing. Follow turns smoothly and keep both figures in frame. Provide practice, retry and a camera shake toggle. Test win, loss and restart."
    ]
  },
  {
    "id": "eclipse",
    "author": "@mylesBaiM",
    "source": "https://x.com/mylesBaiM/status/2131569737691742515",
    "ref": "https://skillry.dev/ai-videos/gpt-astra-6-3/mylesbaim-742515",
    "live": "",
    "image": "eclipse.webp",
    "cat": "film",
    "title": [
      "日食下的熔岩海岸",
      "Eclipse on the Lava Coast"
    ],
    "intro": [
      "日光逐渐隐去，岩浆沿着岩壁流入海面。蒸汽从橙红色的浪花间升起。",
      "Daylight recedes as lava reaches the ocean. Steam rises through the orange surf."
    ],
    "prompts": [
      "生成一段 60 秒的程序化海岸镜头。低机位从黑色玄武岩之间向外移动，露出沿崖壁流下的熔岩。太阳逐渐被遮住，画面从灰金过渡到冷蓝，只剩边缘日冕和岩浆照亮浪花。\n\n用低速流场表现熔岩内部的亮纹与表面冷却的暗壳。海浪碰到高温区域才产生白汽，再让侧风带走。为日食进度、海面、烟雾和相机共用时间轴。交付可拖动时间预览的网页，并检查任意时间跳转后光照是否一致。",
      "Render a one-minute procedural coastline shot. Move low between basalt outcrops to reveal lava on a cliff. As the sun disappears, pass from muted gold into blue, leaving a thin corona and the glow reflected on the surf.\n\nUse a slow flow field for hot seams under cooling crust. Emit steam only where waves meet the hot surface, then carry it sideways in the wind. Drive light, water, mist and camera from one timeline. Check the lighting after seeking to any frame."
    ]
  },
  {
    "id": "treegen-studio",
    "author": "SamG",
    "source": "https://x.com/SamGCoder/status/2131500954109489213",
    "ref": "https://threejs.cc/item/gpt63-treegen-studio/",
    "live": "https://samg-coder.github.io/ProcThreeTree/",
    "image": "treegen-studio.jpg",
    "cat": "tool",
    "title": [
      "TreeGen 三维树木编辑器",
      "TreeGen Studio"
    ],
    "intro": [
      "选一棵橡树，从树干到叶片逐一调整。转动视角检查枝条的疏密，满意后导出三维模型。",
      "Grow a canopy from a single trunk, inspect the branches and export a reusable model."
    ],
    "prompts": [
      "用 Three.js 写一个程序化树木编辑器。中央是带柔和投影的浅灰工作台，左侧放橡树、松树与棕榈预设，右侧控制树龄、分枝角、树冠疏密、叶色和随机种子。\n\n让枝条从父枝表面长出，逐级变细。叶片使用实例渲染，调参时保留同一种子的骨架。加入线框检查、撤销、复位和 GLB 导出。把导出的模型重新导入空场景，确认材质、原点和尺寸都能还原。",
      "Build a procedural tree editor in Three.js. Put a softly shadowed work surface between oak, pine and palm presets and controls for age, branch angle, canopy density, leaf color and seed.\n\nGrow tapering limbs from parent branches. Instance the leaves and keep the skeleton stable when changing foliage. Include wireframe inspection, undo, reset and GLB export. Reimport the file into an empty scene to check its materials, origin and scale."
    ]
  },
  {
    "id": "cloud-crown-valley",
    "author": "岚叔",
    "source": "https://x.com/lanshu/status/2131520819851592024",
    "ref": "https://threejs.cc/item/gpt63-cloud-crown-valley/",
    "live": "https://ygg.lanshuagent.com/",
    "image": "cloud-crown-valley.jpg",
    "cat": "game",
    "title": [
      "云冠谷 · 双坐骑",
      "Cloud Crown Valley"
    ],
    "intro": [
      "骑着金甲白马飞越山谷中的风车与瀑布。入夜后换上幽灵豹，沿山路寻找三座风铃。",
      "Ride past windmills and falls on a white horse, then switch to a spectral cat at dusk."
    ],
    "prompts": [
      "做一款第三人称 3D 骑行探索游戏。用风车和瀑布标出山谷入口，把村庄、吊桥和山顶钟楼连成一条环路。沿路布置三座风铃，收集时让远处的钟楼亮一层。\n\n白天骑金甲白马，夜间可切换成半透明的蓝色灵豹。两种坐骑的步频、腾空时间和转弯半径要明显不同。相机随坡度缓慢抬升，穿过树冠时自动拉近。支持键盘和虚拟摇杆，跑完一圈可在终点重试。",
      "Make a third-person 3D riding game. Mark the valley entrance with a waterfall and a windmill. Connect a village, rope bridge and hilltop tower in a loop. Each of three wind chimes lights one floor of the tower.\n\nRide a white horse in gold tack by day and a translucent blue cat after sunset. Give each a distinct stride, jump and turning radius. Ease the camera uphill and pull it closer under trees. Support keyboard and touch controls and a restart at the finish."
    ]
  },
  {
    "id": "conway-hall",
    "author": "James O’Malley",
    "source": "https://x.com/Psythor/status/2131533997901517224",
    "ref": "https://threejs.cc/item/gpt63-conway-hall/",
    "live": "https://toys.jamesomalley.co.uk/conwayhall3d/",
    "image": "conway-hall.jpg",
    "cat": "scene",
    "title": [
      "伦敦康威大厅漫游",
      "Conway Hall"
    ],
    "intro": [
      "从木地板走到舞台前，再登上二层回廊，从不同角度看天窗投下的光。",
      "Walk from the timber floor to the stage, then look down from the skylit balcony."
    ],
    "prompts": [
      "参考伦敦 Conway Hall 的公开建筑照片，制作可步行参观的网页模型。先核对平面关系和层高，区分能从照片确认的结构与估计的尺寸。重点还原木墙板、双层回廊、天窗格栅和舞台。\n\n按人眼高度放置相机。点击地面寻路，拖动环视，同时提供入口、舞台和楼座三个直达视点。让天光在木材上形成柔和反射。给出参照来源和比例假设，在走廊与楼梯测试穿墙和视点跳动。",
      "Use public photographs of Conway Hall in London to build a walkable web model. Distinguish measured features from estimated dimensions. Focus on wood panels, balcony rails, the gridded skylight and the stage.\n\nSet an eye-level camera with click-to-walk navigation and drag to look. Offer entrance, stage and balcony views. Soften daylight reflected from wood. Document visual references and scale assumptions, then test stair and corridor collisions."
    ]
  },
  {
    "id": "aftershock",
    "author": "Matt Shumer",
    "source": "https://x.com/mattshumer_/status/2131474253505573013",
    "ref": "https://threejs.cc/item/gpt63-aftershock/",
    "live": "",
    "image": "aftershock.jpg",
    "cat": "game",
    "title": [
      "余震 · 城市物理沙盒",
      "Aftershock"
    ],
    "intro": [
      "高楼、街道和车辆都参与物理模拟。换个视角，观察街区从静止到坍落的过程。",
      "Watch a simulated block shift and collapse from street level and from above."
    ],
    "prompts": [
      "制作一个原创网页物理沙盒。用色块清楚的积木搭成一座微缩城市，街区包含楼房、路牌、电车和树木。玩家可切换城市布局，在不同重力下观察积木跌落、碰撞、堆叠和逐渐静止。\n\n提供俯视和街景两种镜头、慢放、单步推进与一键还原。稳定的物体进入休眠，复用重复网格，限制远处的细碎粒子。验证暂停时场景完全静止，复位后能从同样的初始条件重演。",
      "Create an original physics playground in the browser. Build a toy city from colorful blocks, signs, trams and trees. Let visitors choose a layout and vary gravity to see the blocks tumble, stack and settle.\n\nInclude overhead and street views, slow motion, single stepping and reset. Put settled bodies to sleep, share repeated meshes and limit distant particles. Verify that pause freezes the simulation and that reset restores the original conditions."
    ]
  },
  {
    "id": "blacktide",
    "author": "あかくま屋",
    "source": "https://x.com/akakuma0219/status/2131561938668945746",
    "ref": "https://threejs.cc/item/gpt63-blacktide/",
    "live": "https://blacktide.ododo1981.chatgpt.site/",
    "image": "blacktide.jpg",
    "cat": "game",
    "title": [
      "黑帆决斗",
      "Blacktide"
    ],
    "intro": [
      "一黑一红两艘帆船，绕着礁石追逐转向。切换到俯视镜头，看两道白色尾流在海面交错。",
      "Two tall ships weave between reefs. Watch their wakes trace two routes from overhead."
    ],
    "prompts": [
      "制作一款原创的双船竞速小游戏。让黑帆船和红帆船绕过三组深色礁石，争先穿过终点的浮标。海面从浅滩的孔雀绿渐变到远海的靛蓝，白色尾流随转舵弯曲。\n\n玩家掌舵一艘船，另一艘由电脑控制。风向影响帆布鼓起的方向和加速过程，船体随波浪起伏。加入航线提示、跟船与俯视两种机位，以及到达终点后的航迹回放。交付可直接打开的浏览器游戏。",
      "Create an original sailing race in the browser. Guide a black-sailed ship past three reefs and race a red-sailed rival to a pair of buoys. Blend turquoise shallows into indigo water and bend white wakes through turns.\n\nLet the computer helm the rival. Match sail shape and acceleration to the wind and roll the hulls with the swell. Offer chase and overhead views, route hints and a replay showing both paths at the finish."
    ]
  },
  {
    "id": "nezha-live",
    "author": "Silence Hui",
    "source": "https://x.com/silencehui_ai/status/2131527178772947374",
    "ref": "https://threejs.cc/item/gpt63-nezha-live/",
    "live": "https://astra-3d-showcase.pages.dev/",
    "image": "nezha-live.jpg",
    "cat": "scene",
    "title": [
      "天隙流火 · 哪吒",
      "Nezha Above the Ice"
    ],
    "intro": [
      "赤色飘带掠过冰峰，雷云在远处翻涌。转动镜头，近看火焰与冰面的交界。",
      "Circle a mythic figure above ice spires as red silk twists through a thunderstorm."
    ],
    "prompts": [
      "以中国传统神话中的哪吒为灵感，独立设计一位莲花化身的少年神灵，制作可环绕观察的 3D 神话场景。采用原创的莲瓣衣饰、双髻轮廓和朱红长绫，让暖色火光与下方的青蓝冰峰形成对照。\n\n按风的方向计算发丝和绸带摆动，让火星绕过衣摆，在冰面投下移动的暖光。加入全景、面部和绸带三个镜头，支持拖动环绕、滚轮缩放与暂停特效。检查各个角度的轮廓和穿模。",
      "Invent a new lotus spirit inspired by Nezha in traditional Chinese mythology. Design original petal robes, twin hair buns and flowing red silk. Stage the figure in 3D above blue ice spires with a warm rim of firelight.\n\nDrive hair and ribbons from one wind field. Curl embers around the cloth and cast moving light on ice. Provide wide, portrait and cloth views with orbit, zoom and an effects pause. Check silhouette and clipping from every side."
    ]
  }
];
