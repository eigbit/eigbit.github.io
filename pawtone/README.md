# 听爪 Pawtone

[开始体验](https://eigbit.github.io/pawtone/) · [技术调研与实测](https://eigbit.github.io/pawtone/research.html)

录下 3–10 秒猫狗叫声，或者选择本机音频。页面在浏览器本机分析声音，结合你看到的场景和动作，播放一句拟人心声。系统依据有限样本推测猫叫情境和犬声兴奋程度。台词只供趣味体验，不能确认宠物的真实感受，也不能用于诊断。

## 试试配音

1. 选择「收到礼物」，点击「猫叫示例」。听完原声，会听到 “Wow, nice gift!”。
2. 选择「后退躲开」，则会听到“主人，我害怕。”选择「自动匹配」并取消动作，即可只根据声音找台词。
3. 点喇叭播放或停止，点「换一句」切换说法。若浏览器限制自动播放，可手动点喇叭。

## 隐私与部署

- 音频和识别结果不上传。录音、推理和配音均在浏览器中进行。配音是由角色音色预先合成的完整短句，从相同的静态资源中选取。设备不需要安装语音包。
- 在线首页和技术报告共用一组 PV / UV。发给 Vercount 的请求正文只包含固定的项目地址和是否首次访问的标记，主服务不可用时由不蒜子按项目地址计数。请求不附带来源网址、录音、所选场景或分析结果。首次访问标记保存在本机，本地预览不计数。
- 用户主动保存后，浏览器会保留最近 50 条分析摘要、场景、动作和台词编号，可查看或删除。录音不写入存储。浏览器会记住是否关闭自动播报。
- 保持本目录的相对结构即可用 HTTPS 发布。在仓库根目录运行 `python3 -m http.server 8080 --bind 127.0.0.1`，然后打开[本机预览](http://127.0.0.1:8080/pawtone/)。麦克风需要安全上下文和设备授权。

## 材料来源与使用条件

本网页用于个人、非商业研究体验。不同组件保留各自的署名与使用条件。训练得到的 `model/heads.json` 按 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) 提供。演示站不对录音做服务器端处理。若计划用于收费、推广或其他商业发布，应先核对授权或替换受限材料并重训。

### 模型和训练资料

- [Google YAMNet](https://github.com/tensorflow/models/tree/master/research/audioset/yamnet)，TensorFlow Authors，[Apache 2.0](licenses/Apache-2.0.txt)。使用官方 [HDF5 权重](https://storage.googleapis.com/audioset/yamnet.h5) 和 [类别表](https://github.com/tensorflow/models/blob/master/research/audioset/yamnet/yamnet_class_map.csv)。本项目进行批归一化折叠、逐输出通道 int8 量化和输出裁剪，保留 48 个事件输出与原 1,024 维特征。浏览器运行时为本项目实现。
- [CatMeows v1.0.2](https://zenodo.org/records/4008297)，Luca Andrea Ludovico、Stavros Ntalampiras、Giorgio Presti、Simona Cannas、Monica Battini、Silvana Mattiello，2020。依 [DOI 登记](https://api.datacite.org/dois/10.5281/zenodo.4008297) 的 [CC BY-NC 4.0](licenses/CC-BY-NC-4.0.txt) 条件。原录音重采样并提取特征，增加合成噪声和回声作为训练变化。
- [EmotionalCanines](https://github.com/tmdang1101/EmotionalCanines)，Tuan M. Dang、Theron S. Wang、Hridayesh Lekhak、Kenny Q. Zhu，2025。[CC BY-NC-SA 4.0](licenses/CC-BY-NC-SA-4.0.txt)。本次核验文件和波形重叠，筛除重复与标签冲突，提取特征后重新训练。原视频的额外权利未独立核验。
- [ESC-50](https://github.com/karolpiczak/ESC-50)，Karol J. Piczak，2015。数据集整体为 [CC BY-NC 3.0](licenses/CC-BY-NC-3.0.txt)。用于声音前景识别、评测和干扰测试。逐条署名与许可保存在 [ESC-50 原始清单](licenses/ESC-50.txt)。
- [Google FLEURS](https://huggingface.co/datasets/google/fleurs)、[Mini Speech Commands](https://www.tensorflow.org/tutorials/audio/simple_audio) 和 [Audio Cats and Dogs](https://www.kaggle.com/datasets/mmoreaux/audio-cats-and-dogs) 用于测试。未用来拟合声学权重。查看过开发集与部分测试错误，统计用于开发验证。网站不包含原始训练与测试语料。

### 两段真实示例

- `demo/cat.wav` 来自 Heismark 的 [Meow of a pleading cat](https://commons.wikimedia.org/wiki/File:Meow_of_a_pleading_cat.oga)，作者声明公有领域。取开头 5.2 秒，转为 16 kHz、16 位单声道 PCM。
- `demo/dog.wav` 来自 ahill86 的 [DogBARKING.wav](https://freesound.org/people/ahill86/sounds/207124/)，原音 [CC0](https://creativecommons.org/publicdomain/zero/1.0/)。经 Karol J. Piczak 的 ESC-10 子集，片段编号 `4-207124-A-0`，子集为 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)。将 5 秒片段转为 16 kHz、16 位单声道 PCM。该片段在开发折中，不用于模型拟合或独立效能声明。

### 角色配音

- 中英文短句由本项目编写，使用 [hexgrad / Kokoro-82M-v1.1-zh](https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh/tree/01e7505bd6a7a2ac4975463114c3a7650a9f7218) 在构建时离线合成。原模型按 [Apache 2.0](licenses/Apache-2.0.txt) 发布。使用 zf_001、zf_021、zm_010、zf_002、af_maple、af_sol 音色，混合、调整音高与响度后，打包为 `model/voices.bin`。不包含语音模型权重。拟人台词不代表动物真实意图。

### 视觉与文案

- [Nunito](https://github.com/googlefonts/nunito)，Copyright 2014 The Nunito Project Authors。[SIL OFL 1.1](licenses/OFL-Nunito.txt)。
- [Zen Maru Gothic](https://github.com/googlefonts/zen-marugothic)，Copyright 2021 The Zen Maru Gothic Project Authors。[SIL OFL 1.1](licenses/OFL-ZenMaruGothic.txt)。
- 两个字体都为适合本网页的 WOFF2 字符子集。报告内嵌 Nunito 数字字形。
- 宠物和草地由内置图像工具生成。站点标志、线性图标和动态波形由本项目绘制。
- 动作建议参考 [Cats Protection 的猫身体语言](https://www.cats.org.uk/help-and-advice/cat-behaviour/cat-body-language)、[呼噜声说明](https://www.cats.org.uk/cats-blog/why-does-my-cat-purr) 和 [Dogs Trust 的犬只紧张迹象](https://www.dogstrust.org.uk/dog-advice/understanding-your-dog/signs-your-dog-may-be-stressed)。研究资料与各项结论的对应链接见 [技术报告](research.html)。
