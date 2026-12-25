# SnowLetter · 版权与素材说明

**© 2026 DENGYaqi. All rights reserved.**

SnowLetter 的原创代码、文字、程序化模型、界面设计及展示内容由相应权利人保留权利。项目未采用开源许可证。除适用法律、平台条款和第三方许可另有规定外，本仓库未授予复制分发、改编发布或商业利用这些内容的额外许可。

SnowLetter is shared for inspection. Its original code, writing, procedural models, interface and presentation are not offered under an open source license. No additional permission is granted for redistribution, derivative releases or commercial use. Applicable law, platform terms and third-party licenses remain in effect.

## 画面与声音 · Visuals and sound

- 星球、树木、小屋和动物由游戏在运行时生成。封面和[分享预览](docs/images/social.jpg)使用「晚灯」实时场景和单独排版的标题。截图和无声动图录自浏览器，使用示例世界和虚构信件。动图压缩了操作间隔。字体由设备提供。
- 项目制作过程中使用了 OpenAI Sound。三段专为游戏生成的音频经过剪辑、调音和转码，分别用于配乐、交互提示与天气。仓库只包含游戏用的七个 MP3，不含音频工程。项目没有对生成内容作排他性承诺。
- The game renders its own scenes. The covers add title lettering to the live scene. Screenshots and silent, time-compressed captures use sample worlds and a fictional letter. Audio was generated for the game with OpenAI Sound, then edited and encoded. No exclusivity is claimed for generated material.

| 文件 · File | 用途 · Use |
| --- | --- |
| `public/lantern.mp3` | 背景配乐 · Background music |
| `public/bell0.mp3` – `bell3.mp3` | 交互提示 · Interaction cues |
| `public/breeze0.mp3`, `breeze13.mp3` | 天气环境声 · Weather ambience |

## 第三方软件 · Dependencies

第三方包依照各自的许可证使用，项目的权利保留声明不改变这些许可。版本以 [package-lock.json](package-lock.json) 为准。安装依赖后，各包的完整许可见其安装目录。下方保留直接运行依赖的许可原文。

Third-party packages retain their own licenses. The lockfile records the versions. The notices below are reproduced from the four direct runtime dependencies.

### three 0.180.0

~~~text
The MIT License

Copyright © 2010-2025 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
~~~

### qrcode 1.5.4

~~~text
The MIT License (MIT)

Copyright (c) 2012 Ryan Day

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
~~~

### @noble/ciphers 1.3.0

~~~text
The MIT License (MIT)

Copyright (c) 2022 Paul Miller (https://paulmillr.com)
Copyright (c) 2016 Thomas Pornin <pornin@bolet.org>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the “Software”), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
~~~

### @noble/hashes 1.8.0

~~~text
The MIT License (MIT)

Copyright (c) 2022 Paul Miller (https://paulmillr.com)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the “Software”), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
~~~
