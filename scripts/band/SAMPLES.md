# Recordings in the saloon music and effects

Everything in the finished MP3s is CC0 1.0. The licenses were read at the source on 2026-12-24. No raw recording is in the repo.

## Music

| Pack | Author | Pinned version | Used for |
| --- | --- | --- | --- |
| [Old Piano FB](https://freepats.zenvoid.org/Piano/honky-tonk-piano.html), [CC0](https://creativecommons.org/publicdomain/zero/1.0/) | Piotr Barcz, assembled by FreePats | [2020-04-01 archive](https://github.com/freepats/old-piano-FB/releases/download/2020-04-01/PianoFB-SFZ+FLAC-20200401.7z), SHA-256 `da35c93967c421b17f7219c12a37830ffd2b19f54f8a0a71203fc6161b079b45` | Piano |
| [Ganjo](https://github.com/sfzinstruments/ganjo), [CC0](https://github.com/sfzinstruments/ganjo/blob/ccff5cd5cd3b513873a48994c07724d9d3c39e1c/LICENSE.md) | itsclipping | `ccff5cd5cd3b513873a48994c07724d9d3c39e1c` | Banjo (a six-string guitar banjo) |
| [Shinyguitar](https://github.com/sfzinstruments/karoryfer.shinyguitar), [CC0](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/LICENSE) | Karoryfer Samples | `57243cca85277dbcc120ce17c6178032f93c80f3` | Archtop guitar, microphone takes |
| [Clean Fender FSBS](https://github.com/freepats/electric-guitar-FSBS-clean), [CC0](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/LICENSE.txt) | FreePats | `192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91` | Low electric guitar |
| [Double bass](https://github.com/sfzinstruments/dsmolken.double-bass), [CC0](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/LICENSE) | D. Smolken | `c2985eb647109d2a8f30a70071e3e163339d7396` | Upright bass, plucked and bowed |
| [Swirly Drums](https://github.com/sfzinstruments/karoryfer.swirly-drums), [CC0](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/LICENSE) | Karoryfer Samples | `c40dafe0011cb2e54c0c220ff0fa308a11fc60f5` | Brushes, kick, foot hat, brushed tom |
| [Hohner Special 20 harmonicas in C and F](https://github.com/sgossner/VCSL), [CC0](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/LICENSE) | Versilian Studios LLC | `c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e` | Harmonica |

The renderer tunes each take and shifts it by at most 2.2 semitones. It then trims and mixes it. The piano and the banjo have one recorded strength, so quiet notes also pass through a low-pass filter. The electric guitar has an added tremolo.

## Effects

All recordings below are by [Versilian Studios LLC](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/README.md), [CC0 1.0](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/LICENSE), from VCSL revision `c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e`. Each link pins the file at that revision. The renderer verifies the Git blob ID before trimming, changing playback speed, fading and mixing. Only the finished MP3s are intended for the TV.

| Key | Recording | Git blob |
| --- | --- | --- |
| rub | [Cabasa1_Rub_v1_rr1_Mid.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Idiophones/Struck%20Idiophones/Cabasa/Cabasa1_Rub_v1_rr1_Mid.wav) | 1bf47b283ee4238818fa37015ab50ca26a0c6c6d |
| thump | [Cajon_hit1_f_rr1.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Idiophones/Struck%20Idiophones/Cajon/Cajon_hit1_f_rr1.wav) | fb3a34a2db5b3456efd8b9650851d7716a5b9bd1 |
| tap | [Cajon_hit3_p_rr1.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Idiophones/Struck%20Idiophones/Cajon/Cajon_hit3_p_rr1.wav) | ed10efadab2f50bdaa0a3ad4cbf626a2486e08e9 |
| clave | [Claves1_Hit_v1_rr1_Mid.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Idiophones/Struck%20Idiophones/Claves/Claves1_Hit_v1_rr1_Mid.wav) | 074c11f639e3207fd5e55dc8f869902ed4785f7a |
| bell | [HB_2.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Idiophones/Struck%20Idiophones/Hand%20Bells%2C%20Nepalese/HB_2.wav) | f868c3fbb14b53adf733e4dff505f057b433fc25 |
| crank | [Ratchet2_Crank_v1_rr1_Mid.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Idiophones/Struck%20Idiophones/Ratchet/Ratchet2_Crank_v1_rr1_Mid.wav) | 7f3a0940b135b2f649d13f823d170ec5a952813d |
| swish | [Mid_ShakerHighFaster_Down_rr1.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Idiophones/Struck%20Idiophones/Shaker%2C%20Small/Mid_ShakerHighFaster_Down_rr1.wav) | d04a94860571471202fbf14cfcb4cc90a15ef873 |
| snap | [slapstick_quiet_rr2.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Idiophones/Struck%20Idiophones/Slapstick/slapstick_quiet_rr2.wav) | b3720dedf715e89e5c338b00c44e495936f4b476 |
| spurs | [sleighbell2_hit_2.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Idiophones/Struck%20Idiophones/Sleigh%20Bells/sleighbell2_hit_2.wav) | da372a04424604890a14f80cee9ffb5dbfbd5b02 |
| rattle | [vibraslap_rr2.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Idiophones/Struck%20Idiophones/Vibraslap/Legacy/vibraslap_rr2.wav) | 57ba3c8a75f5825428a99288f81de8197d1740f8 |
| knock | [wood_click2_mp.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Idiophones/Struck%20Idiophones/Woodblock/wood_click2_mp.wav) | f9c0fae178baa8d10863e8b3fcca8d27297d92e6 |
| tick | [wood_click_mp.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Idiophones/Struck%20Idiophones/Woodblock/wood_click_mp.wav) | f625cb9b072b8a88ad588f8c125654f31e8c36cb |

## Packs reviewed and not used

| Pack and author | Decision |
| --- | --- |
| [FSS steel-string](https://freepats.zenvoid.org/Guitar/steel-acoustic-guitar.html), FlameStudios and FreePats | GPLv3 or later with an exception for compositions: "if you create a composition which uses these sounds, and mix these sounds or unaltered portions of these sounds into the composition, these sounds do not by themselves cause the entire composition as a whole to be covered by the GNU General Public License." The archtop is CC0 and has more takes, so the exception isn't needed. |
| [Kay 5-string banjo](https://github.com/sfzinstruments/FlameStudios.Kay5StringBanjo), FlameStudios | Rejected. It is GPLv3 with no exception for compositions. Its notes also report clipping and room noise. |
| [Solo violin](https://github.com/sgossner/VSCO-2-CE), Versilian Studios | CC0, but rejected as a fiddle. It has one take for each note and strength, always with vibrato, and a noise floor near -38 dB. |
| [Emilyguitar](https://github.com/sfzinstruments/karoryfer.emilyguitar) and [Meatbass](https://github.com/sfzinstruments/karoryfer.meatbass), Karoryfer Samples | CC0. Not needed next to the archtop and the double bass. |
| [Western SFX](https://brightknot.itch.io/western-sfx), Brightknot | Rejected in the earlier review: paid, synthesized, and its license forbids redistribution. |

The spur, card and trapdoor effects use percussion, not field recordings of those objects. No cleared recording of whistling, jaw harp or slide guitar is in the music.

## Rebuild

With FFmpeg, curl and bsdtar on PATH and Python 3.12, install numpy==2.5.5 scipy==1.18.1 soundfile==0.14.0 pyloudnorm==0.2.0 matplotlib==3.11.2 in an environment outside the repo. Run these in `scripts/band`:

```sh
python samples.py          # fetch and measure the takes, about 0.7 GB
python check_notes.py      # print the charts and look for wrong notes
for piece in desert night nominations runoff sundown hung town mafia reveal; do python render.py $piece && python check.py $piece; done
python cues.py             # the effects
python listen.py           # the listening page and the list below
```

Output goes to `~/mafia-evidence/audio/`. The notes are in `charts.py` and the backing parts in `arrange.py`.

The `hung`, `town` and `mafia` pieces play once. The others are loops.

An MP3 of a loop has 0.25 seconds of the loop before its start and after its end. A player must loop from 0.25 seconds for the exact length in `<piece>.json`, as the listening page does.

## Every take in the music

<!-- takes -->

### Old Piano FB (22 takes)

- A#3.flac, from the archive listed under Music
- A3.flac, from the archive listed under Music
- A4.flac, from the archive listed under Music
- C#5.flac, from the archive listed under Music
- C3.flac, from the archive listed under Music
- C5.flac, from the archive listed under Music
- D#5.flac, from the archive listed under Music
- D3.flac, from the archive listed under Music
- D5.flac, from the archive listed under Music
- E3.flac, from the archive listed under Music
- E4.flac, from the archive listed under Music
- E5.flac, from the archive listed under Music
- F#3.flac, from the archive listed under Music
- F2.flac, from the archive listed under Music
- F3.flac, from the archive listed under Music
- F4.flac, from the archive listed under Music
- F5.flac, from the archive listed under Music
- G#2.flac, from the archive listed under Music
- G#4.flac, from the archive listed under Music
- G3.flac, from the archive listed under Music
- G4.flac, from the archive listed under Music
- G5.flac, from the archive listed under Music

### freepats/electric-guitar-FSBS-clean (70 takes)

- [A2_s2_soft_01.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/A2_s2_soft_01.flac) `fecdf34c810538754f6ac9eaa5b2ede5b459a67d`
- [A2_s2_soft_02.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/A2_s2_soft_02.flac) `db587d0673eba3a185847e16d3f352ee81448174`
- [A2_s2_soft_03.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/A2_s2_soft_03.flac) `a509b727c21a9fb82eb6f1407a6c0ee4c522e543`
- [A2_s2_soft_04.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/A2_s2_soft_04.flac) `8d41b23e3d572f36a9fc9893f1c93d9e36beede1`
- [B3_s5_01.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/B3_s5_01.flac) `94a447a6f293ae4f405a1dc5d36eb0c60dc0cd1b`
- [B3_s5_02.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/B3_s5_02.flac) `0ed322546cd7a32f4272fc4b0ae95b50e2d6a98a`
- [B3_s5_03.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/B3_s5_03.flac) `0088a92f01c2ad8b16563871f2846918a704a6f8`
- [B3_s5_04.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/B3_s5_04.flac) `d779bc049d0aa32700298ec00bb33cc35f53f54a`
- [B3_s5_soft_01.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/B3_s5_soft_01.flac) `fb5d486a28a2fc066fc60627d35ce22f5e0d0299`
- [B3_s5_soft_02.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/B3_s5_soft_02.flac) `f905c034ecf149e63b99e53b649c28fbdccf6744`
- [B3_s5_soft_04.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/B3_s5_soft_04.flac) `110549ffe1b3636beaadb8a8d19e3c7e7e2f3d85`
- [B4_s6_01.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/B4_s6_01.flac) `6867ce666c7d4df0c287b9dd4296ef25c06f53cd`
- [B4_s6_02.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/B4_s6_02.flac) `f3a9ced6ddeae157631c887f01f4c2d1321c00db`
- [B4_s6_03.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/B4_s6_03.flac) `9a6a3a4f4bac4389dee67be18810ffbf855ffd54`
- [B4_s6_04.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/B4_s6_04.flac) `aa1e1adcb478a33c61935cef435c9a5fba32bf7f`
- [C#4_s5_01.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/C%234_s5_01.flac) `fd33ac559cc1b786f9d3833403a70f97731a3320`
- [C#4_s5_02.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/C%234_s5_02.flac) `b34eeac4875796f8e1f3dac2d39deb19372e0f84`
- [C#4_s5_03.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/C%234_s5_03.flac) `a59d8f44e1c98d639842c4ba708d8755201ce2c6`
- [C#4_s5_04.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/C%234_s5_04.flac) `a24a86560392629bed6f3fc9a988e8543f0d77d1`
- [C3_s2_04.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/C3_s2_04.flac) `40bbbc628c7a7f172409206d7df079af062bc58e`
- [C3_s2_soft_01.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/C3_s2_soft_01.flac) `ef214ed3959d89d13a17400ddef5f688544e4c1e`
- [C3_s2_soft_02.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/C3_s2_soft_02.flac) `5504827eb05d444dc2ad98a664f37b887b959f28`
- [C3_s2_soft_03.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/C3_s2_soft_03.flac) `2970df549e3f0980a188b04e64246de9c9967971`
- [C3_s2_soft_04.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/C3_s2_soft_04.flac) `6dbc55e6bf56fe583647dd811561dcb11ca03129`
- [C5_s6_01.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/C5_s6_01.flac) `7bb6eaba1dd7dfc4e95a8379cbab69d9f0de8a0c`
- [C5_s6_02.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/C5_s6_02.flac) `0170381afaf276f6e7f874080eb56978058b9d0a`
- [C5_s6_03.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/C5_s6_03.flac) `9109382d507bc005e37dd81036a66f11d50057a0`
- [D3_s3_01.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/D3_s3_01.flac) `bc420db44a159c8384d5b13c7bccf6f904bb36c9`
- [D3_s3_02.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/D3_s3_02.flac) `85471282be08dc36615128053cf3d682c52d8b40`
- [D3_s3_03.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/D3_s3_03.flac) `60fb379c730ae049c11a4e17db7e24185856f29d`
- [D3_s3_04.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/D3_s3_04.flac) `e7f5ab97bf9ecd9de4d60c1d129e1c18b1b770b5`
- [D3_s3_soft_01.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/D3_s3_soft_01.flac) `f612b12024520ccce5b03f3c1fb09082d26b7299`
- [D3_s3_soft_02.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/D3_s3_soft_02.flac) `c430b95fc8361bd8e3ff0fd3004dafd272827a41`
- [D3_s3_soft_03.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/D3_s3_soft_03.flac) `de8c5b29c80838c6461befa0b71759d306c22a86`
- [D3_s3_soft_04.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/D3_s3_soft_04.flac) `42c4649600484267c39d00bf2074c40711704f7f`
- [D5_s6_01.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/D5_s6_01.flac) `d8e06bc7341a8f98fea5c4a634d6e0231df7c5cf`
- [D5_s6_02.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/D5_s6_02.flac) `93df80a77bcdd421c3793a1dd57ba5e61ddc1821`
- [D5_s6_03.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/D5_s6_03.flac) `2440d73a12d12432fe9e95601dbcc211515d3da7`
- [E3_s3_01.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/E3_s3_01.flac) `5e41b4ca2bae43130012ea780edee225b5bc6fca`
- [E3_s3_02.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/E3_s3_02.flac) `3783e672428ada74f06a3f9d4b097f315878aa99`
- [E3_s3_03.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/E3_s3_03.flac) `5ddfd546b7b35fa41c73e9d8eab64dcf4c397987`
- [E3_s3_04.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/E3_s3_04.flac) `bb779353a968ebae4e27973dc2e701f096ac4629`
- [E3_s3_soft_01.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/E3_s3_soft_01.flac) `3a67a56e968cf79b18178091526de06af920ba25`
- [E3_s3_soft_02.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/E3_s3_soft_02.flac) `ab516bfe2a98c0806fe5948af3edc9d4a526d674`
- [E3_s3_soft_03.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/E3_s3_soft_03.flac) `b39881656e0a1c810b597a16a8a858f32f992db3`
- [E3_s3_soft_04.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/E3_s3_soft_04.flac) `2da0efa02dedcfa406e9ff361bc95cb684664628`
- [E4_s6_01.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/E4_s6_01.flac) `9706578b72b095c896d02f9831bc743b0ef3c027`
- [E4_s6_02.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/E4_s6_02.flac) `06f15419e62616a875d75b95ef0b68fe251bbf19`
- [E4_s6_03.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/E4_s6_03.flac) `167578181a6c3bb7bc219fdf02cf6c4985f56538`
- [E4_s6_04.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/E4_s6_04.flac) `15ca452cc4bb34eb6f7fc8e2faf2dad383587289`
- [F2_s1_soft_01.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/F2_s1_soft_01.flac) `087a7ad85deb71d17fc370c26af4e5085b277ede`
- [F2_s1_soft_02.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/F2_s1_soft_02.flac) `d5236bfea31b0ebd53b51b03f110dd0254a6e4a3`
- [F2_s1_soft_04.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/F2_s1_soft_04.flac) `615e7f52b1d08233c3d3e95d6393c4c2dd7bd98a`
- [F5_s6_01.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/F5_s6_01.flac) `0ead4d7b759cd68e217cfb76f1ac496ec434760b`
- [F5_s6_02.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/F5_s6_02.flac) `ffcfc9449a6f8111c138a5d30233568cfb5f758e`
- [F5_s6_04.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/F5_s6_04.flac) `3dbed48abaca4d6bbcdd1ebf7fc51a82a3cf6622`
- [G#5_s6_01.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/G%235_s6_01.flac) `c2cb01c8fa0af541451727e2fcaf164903140fda`
- [G#5_s6_02.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/G%235_s6_02.flac) `63a8ab8ce780fd23fa49b419bee01e754bc84bd3`
- [G3_s4_01.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/G3_s4_01.flac) `b23ac7172bcad91f89767ac610a796c34beb9dbe`
- [G3_s4_02.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/G3_s4_02.flac) `facd9c0ec3408073a824dc7bdb00c75a96c3f861`
- [G3_s4_03.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/G3_s4_03.flac) `2f29a87223b307e3908a5c4f189f90d76129471e`
- [G3_s4_04.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/G3_s4_04.flac) `d39331cb761b7910c622b92be3a36186182d72eb`
- [G3_s4_soft_01.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/G3_s4_soft_01.flac) `fe5b6406569595ebc04ecda1e08baa7619b22683`
- [G3_s4_soft_02.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/G3_s4_soft_02.flac) `0e826c4293e81f57821df773f231e3e78182a160`
- [G3_s4_soft_03.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/G3_s4_soft_03.flac) `f514aca105cbee50af28f11f243be3289a41e5a9`
- [G3_s4_soft_04.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/G3_s4_soft_04.flac) `d7a3e3dd452324ec3127da1c38d985468299779a`
- [G4_s6_01.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/G4_s6_01.flac) `1b45084592b86b3f76424131d199888424d25c3a`
- [G4_s6_02.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/G4_s6_02.flac) `f14429f680778280d54b121372e06a3d43649d1a`
- [G4_s6_03.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/G4_s6_03.flac) `714b09b7e9a805e05f566ac3b9dc4f3340166453`
- [G4_s6_04.flac](https://github.com/freepats/electric-guitar-FSBS-clean/blob/192cf0d9bf2c4ba6ead8e3524ba3f78818e4fe91/samples/bridge/G4_s6_04.flac) `3eb29315c47b2537efb1f4042af5aa92cc7c7191`

### sfzinstruments/dsmolken.double-bass (40 takes)

- [arco_a2_p_down.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/arco/arco_a2_p_down.wav) `37ccf5ffe212920c80aecc8216d9750a68e1dfc1`
- [arco_a2_p_up.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/arco/arco_a2_p_up.wav) `2c33b8d42118a50ac34494a3dd46d05d273e2c3a`
- [arco_a2_pp_down.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/arco/arco_a2_pp_down.wav) `59f4bea0e026be1093b04b432b3eee6da14390c7`
- [arco_a2_pp_up.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/arco/arco_a2_pp_up.wav) `af155133fb424237dc37cccd5698db6db33e5641`
- [arco_bb1_p_down.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/arco/arco_bb1_p_down.wav) `307f37270ca5dbf64efba3a9565f0dba5c73e190`
- [arco_bb1_p_up.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/arco/arco_bb1_p_up.wav) `1645b57f441579698d51794301b3cd04134e65bd`
- [arco_bb1_pp_down.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/arco/arco_bb1_pp_down.wav) `ffdbc15b16908092b71c5113d95d19022d9c2570`
- [arco_bb1_pp_up.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/arco/arco_bb1_pp_up.wav) `ac25f5d9dd19d63afaea6cdcaf5d10af35c9a497`
- [arco_d2_p_down.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/arco/arco_d2_p_down.wav) `deb871c37936bc93f630d494221dc30d5145026e`
- [arco_d2_p_up.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/arco/arco_d2_p_up.wav) `f06f77ce6b78813decf7ede090f84ca17d8793a9`
- [arco_d2_pp_down.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/arco/arco_d2_pp_down.wav) `acf397f25c5af21d9c5626091883b55d352d5d9c`
- [arco_d2_pp_up.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/arco/arco_d2_pp_up.wav) `391ffe6555f965480c3db8798925f5a2915105fd`
- [arco_f2_p_down.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/arco/arco_f2_p_down.wav) `ae16477d3c8286939c031c1d74c9d528b9c46af6`
- [arco_f2_pp_down.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/arco/arco_f2_pp_down.wav) `395afc1b016813e985974d0944b4f052c134742b`
- [pizz_a2_fa.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/pizz/pizz_a2_fa.wav) `ac2af8a18cda95876f97594cdd5a8391aab89d1e`
- [pizz_a2_fb.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/pizz/pizz_a2_fb.wav) `3b388e3a980bf62ee1e84188b4b7a53b710f38af`
- [pizz_a2_fc.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/pizz/pizz_a2_fc.wav) `294616f4b7c709471547211086ffe034c2dc0d40`
- [pizz_a2_fd.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/pizz/pizz_a2_fd.wav) `e5e11607b8e1abced89618fc2a2fbf3167fe0739`
- [pizz_a2_ma.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/pizz/pizz_a2_ma.wav) `94ccf048baffade980ee3767ae605a71898cd62d`
- [pizz_a2_mb.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/pizz/pizz_a2_mb.wav) `77fbc43d79f197b56c75f69e11a9ad0e5f863540`
- [pizz_a2_mc.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/pizz/pizz_a2_mc.wav) `189cf7a30895f2e960e7968bce3a191deaa96306`
- [pizz_a2_md.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/pizz/pizz_a2_md.wav) `daee22be9038db2db8f9bb6e53af5f0286d7102d`
- [pizz_bb1_ma.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/pizz/pizz_bb1_ma.wav) `0c33a89f9cb2339c2fd5c9a0a3ecc1631f0e3f70`
- [pizz_bb1_mb.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/pizz/pizz_bb1_mb.wav) `237ccb529b8e4b94d017021d86a0ee7562c681bd`
- [pizz_d2_fa.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/pizz/pizz_d2_fa.wav) `3621bf45030c0cfead9b76db79269f403a3df629`
- [pizz_d2_fb.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/pizz/pizz_d2_fb.wav) `f784417c80002656654a522c8d4927c735492d41`
- [pizz_d2_fc.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/pizz/pizz_d2_fc.wav) `e659905f36306e9814614005b8b6cc551c17e459`
- [pizz_d2_fd.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/pizz/pizz_d2_fd.wav) `05439e4ebe0298b020692170a18989f323258abc`
- [pizz_d2_ma.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/pizz/pizz_d2_ma.wav) `53db9d0c8aca2c23659d1b7d839990f74e206056`
- [pizz_d2_mb.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/pizz/pizz_d2_mb.wav) `96d3af8ee18e65c7d1b668cd20ac1113dd8ba43b`
- [pizz_d2_mc.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/pizz/pizz_d2_mc.wav) `78e18e60542ca1509fe770176bda41ee40597b2a`
- [pizz_d2_md.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/pizz/pizz_d2_md.wav) `5fd824c2d07f2fbee5050b13ee6ee7c06f6d0c41`
- [pizz_f2_fa.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/pizz/pizz_f2_fa.wav) `ecffa0194d82f50a97463e5688e904be903b8ae3`
- [pizz_f2_fb.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/pizz/pizz_f2_fb.wav) `028a0a8cb5ccbb1a869ef3e07dc838ae2c0cd97a`
- [pizz_f2_fc.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/pizz/pizz_f2_fc.wav) `78229cdd7847066d62d267a948d67faef65411b3`
- [pizz_f2_fd.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/pizz/pizz_f2_fd.wav) `307849c154a1674933b56369ea16ce50d2cae4f5`
- [pizz_f2_ma.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/pizz/pizz_f2_ma.wav) `9b12fa2366f38f47f62a14793c95526dd34fb281`
- [pizz_f2_mb.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/pizz/pizz_f2_mb.wav) `f23a42f6ff3d165632a75d9b8732c2f74f0c7309`
- [pizz_f2_mc.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/pizz/pizz_f2_mc.wav) `58be71ca61c5d9b4031ef18a9314526df62c4185`
- [pizz_f2_md.wav](https://github.com/sfzinstruments/dsmolken.double-bass/blob/c2985eb647109d2a8f30a70071e3e163339d7396/pizz/pizz_f2_md.wav) `3ae0a831720f7b42fb518db5a07ab1340d3e17a3`

### sfzinstruments/ganjo (22 takes)

- [Banjo_Common - A#4.wav](https://github.com/sfzinstruments/ganjo/blob/ccff5cd5cd3b513873a48994c07724d9d3c39e1c/Common/Banjo_Common%20-%20A%234.wav) `abf033bbb35a35ef730096e945c827e8d95ef8ad`
- [Banjo_Common - A#4_3.wav](https://github.com/sfzinstruments/ganjo/blob/ccff5cd5cd3b513873a48994c07724d9d3c39e1c/Common/Banjo_Common%20-%20A%234_3.wav) `03b292babce129baf484f2a5bf320568783c89a6`
- [Banjo_Common - A#4_4.wav](https://github.com/sfzinstruments/ganjo/blob/ccff5cd5cd3b513873a48994c07724d9d3c39e1c/Common/Banjo_Common%20-%20A%234_4.wav) `a25b2b3d9624b6bda9ddfd9d81e03594cf175a08`
- [Banjo_Common - A#4_6.wav](https://github.com/sfzinstruments/ganjo/blob/ccff5cd5cd3b513873a48994c07724d9d3c39e1c/Common/Banjo_Common%20-%20A%234_6.wav) `1668d31de984d48e8239c53113842f08574287f0`
- [Banjo_Common - A4.wav](https://github.com/sfzinstruments/ganjo/blob/ccff5cd5cd3b513873a48994c07724d9d3c39e1c/Common/Banjo_Common%20-%20A4.wav) `2c812fbe4e2597b2594b36c83449d097e27f5df8`
- [Banjo_Common - B4.wav](https://github.com/sfzinstruments/ganjo/blob/ccff5cd5cd3b513873a48994c07724d9d3c39e1c/Common/Banjo_Common%20-%20B4.wav) `be8be2f8f803fe171ddfe7f7b9cc53676f588529`
- [Banjo_Common - B4_3.wav](https://github.com/sfzinstruments/ganjo/blob/ccff5cd5cd3b513873a48994c07724d9d3c39e1c/Common/Banjo_Common%20-%20B4_3.wav) `ae3b71678274f8f7ca0db22ac4bb18f85d476cef`
- [Banjo_Common - B4_4.wav](https://github.com/sfzinstruments/ganjo/blob/ccff5cd5cd3b513873a48994c07724d9d3c39e1c/Common/Banjo_Common%20-%20B4_4.wav) `03f8db28cb573bbfab143b59f5cb89d0cce95b66`
- [Banjo_Common - B4_5.wav](https://github.com/sfzinstruments/ganjo/blob/ccff5cd5cd3b513873a48994c07724d9d3c39e1c/Common/Banjo_Common%20-%20B4_5.wav) `0ef55f54391828712e0b0ba5d06a3a4fd830a704`
- [Banjo_Common - C#4.wav](https://github.com/sfzinstruments/ganjo/blob/ccff5cd5cd3b513873a48994c07724d9d3c39e1c/Common/Banjo_Common%20-%20C%234.wav) `32d41cbd4eaba7fde36c637db7b5417a4a49e02c`
- [Banjo_Common - C#4_2.wav](https://github.com/sfzinstruments/ganjo/blob/ccff5cd5cd3b513873a48994c07724d9d3c39e1c/Common/Banjo_Common%20-%20C%234_2.wav) `dc737606ea61a30c1e523452e15f5dca50fad121`
- [Banjo_Common - C#5.wav](https://github.com/sfzinstruments/ganjo/blob/ccff5cd5cd3b513873a48994c07724d9d3c39e1c/Common/Banjo_Common%20-%20C%235.wav) `4ac8dc346cd7305cb29e04fc6826ed010dd4dc58`
- [Banjo_Common - C5.wav](https://github.com/sfzinstruments/ganjo/blob/ccff5cd5cd3b513873a48994c07724d9d3c39e1c/Common/Banjo_Common%20-%20C5.wav) `482527d1c46b37b2aa6bf66bb458ede0c58b87ba`
- [Banjo_Common - D#5.wav](https://github.com/sfzinstruments/ganjo/blob/ccff5cd5cd3b513873a48994c07724d9d3c39e1c/Common/Banjo_Common%20-%20D%235.wav) `e0116bb54fad2a239e2c2ab05c6b4fc5ba651ce9`
- [Banjo_Common - D#5_2.wav](https://github.com/sfzinstruments/ganjo/blob/ccff5cd5cd3b513873a48994c07724d9d3c39e1c/Common/Banjo_Common%20-%20D%235_2.wav) `e67084ef05c299055d3a42493b2c2bdf560a9611`
- [Banjo_Common - D4.wav](https://github.com/sfzinstruments/ganjo/blob/ccff5cd5cd3b513873a48994c07724d9d3c39e1c/Common/Banjo_Common%20-%20D4.wav) `111b2009209b55df48f0aabab9677c8921ed1a7e`
- [Banjo_Common - E4.wav](https://github.com/sfzinstruments/ganjo/blob/ccff5cd5cd3b513873a48994c07724d9d3c39e1c/Common/Banjo_Common%20-%20E4.wav) `9c93fe5c67bf87ed7a2c664d30fa74e04f43d418`
- [Banjo_Common - F#4_4.wav](https://github.com/sfzinstruments/ganjo/blob/ccff5cd5cd3b513873a48994c07724d9d3c39e1c/Common/Banjo_Common%20-%20F%234_4.wav) `2a2c40d76a2617f20deb970f22d7633eb378ccc3`
- [Banjo_Common - F#4_5.wav](https://github.com/sfzinstruments/ganjo/blob/ccff5cd5cd3b513873a48994c07724d9d3c39e1c/Common/Banjo_Common%20-%20F%234_5.wav) `a4ced325afe0ab9c9d626601b82079d24bee6c29`
- [Banjo_Common - F#4_6.wav](https://github.com/sfzinstruments/ganjo/blob/ccff5cd5cd3b513873a48994c07724d9d3c39e1c/Common/Banjo_Common%20-%20F%234_6.wav) `1907cb19cabcba56697779c10e9de89c1829874f`
- [Banjo_Common - F4.wav](https://github.com/sfzinstruments/ganjo/blob/ccff5cd5cd3b513873a48994c07724d9d3c39e1c/Common/Banjo_Common%20-%20F4.wav) `8b6a5db91cbd2d7e1e0ac921c58f25698ed63b14`
- [Banjo_Common - G4_2.wav](https://github.com/sfzinstruments/ganjo/blob/ccff5cd5cd3b513873a48994c07724d9d3c39e1c/Common/Banjo_Common%20-%20G4_2.wav) `5f69a5827817d32015ec6ba9645c22b36179d441`

### sfzinstruments/karoryfer.shinyguitar (62 takes)

- [a3_vl1_rr1_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/a3_vl1_rr1_1.wav) `80535c91faf2df069593f3ae0b0280f98c13ab1a`
- [a3_vl1_rr2_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/a3_vl1_rr2_1.wav) `261baa45c8db3f578bfe26499a0feabaa6691562`
- [a3_vl1_rr3_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/a3_vl1_rr3_1.wav) `3fb5f7721526674365d591c368d30e2d66ae2307`
- [a3_vl1_rr4_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/a3_vl1_rr4_1.wav) `656274e1083a18a43a4f4cf03bde9875d7fa3de9`
- [a3_vl2_rr1_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/a3_vl2_rr1_1.wav) `ef10c29b49aa674e2d5c5c2eadb2c257c8cc7c63`
- [a3_vl2_rr2_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/a3_vl2_rr2_1.wav) `c5261c5e37d042555032b702424e045071241d10`
- [a3_vl2_rr3_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/a3_vl2_rr3_1.wav) `e257bd526890237df55adb7fdf017df372670993`
- [a3_vl2_rr4_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/a3_vl2_rr4_1.wav) `46f09781f202c0eb34480d7837c65566a37cc64a`
- [a3_vl3_rr1_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/a3_vl3_rr1_1.wav) `9864c60f60bb48ad35bb240b345e88fca08c5987`
- [a4_vl1_rr1_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/a4_vl1_rr1_1.wav) `4c6620b90cae04fb98c2b02a1cb90215edb3949e`
- [a4_vl1_rr2_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/a4_vl1_rr2_1.wav) `bc477baa0ad2248a25034ef2d9cec349a9eebbe7`
- [a4_vl1_rr3_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/a4_vl1_rr3_1.wav) `625a7e608db4c88c2bf7e31a3998dcdf1375304a`
- [a4_vl1_rr4_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/a4_vl1_rr4_1.wav) `1239d4b0aa57e3102e4da14a479a45a49aaab9c5`
- [a4_vl2_rr2_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/a4_vl2_rr2_1.wav) `647d5a9de6d9563b83e53b57c07ffb2a9938eb21`
- [a4_vl2_rr4_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/a4_vl2_rr4_1.wav) `97cd90573af85bb4b5eb38723c207afa0d8fc6b2`
- [a4_vl3_rr3_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/a4_vl3_rr3_1.wav) `15c7289bfa36eba0aec76b238e769d60352e6793`
- [a4_vl3_rr4_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/a4_vl3_rr4_1.wav) `c2b03e4cf7e7bf3ae7916715e8632079f8106145`
- [c4_vl1_rr1_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/c4_vl1_rr1_1.wav) `a74b59bd9ffee5d6727f280ad436b5e5220d392f`
- [c4_vl1_rr2_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/c4_vl1_rr2_1.wav) `8fa57aa249f78d6ad7fbe09751dd411697e26854`
- [c4_vl1_rr3_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/c4_vl1_rr3_1.wav) `346a1bac6cdbeba4bee8cd939eb8b59952430e34`
- [c4_vl1_rr4_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/c4_vl1_rr4_1.wav) `c6bd3a4288308c4d2f50e57fbf57c322d7f919ad`
- [c4_vl2_rr1_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/c4_vl2_rr1_1.wav) `caf6cec14fabced9cae376e6d469cb2d048e6da5`
- [c4_vl2_rr2_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/c4_vl2_rr2_1.wav) `e7070dca5dceb67157ac4521d1ce81f4d420cada`
- [c4_vl2_rr3_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/c4_vl2_rr3_1.wav) `71175f7d38a529f87f05f5c30a3549e92e023d97`
- [c4_vl2_rr4_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/c4_vl2_rr4_1.wav) `4ada89b3d41678da4b90f6504e6d8c79ffbc48c1`
- [c4_vl3_rr4_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/c4_vl3_rr4_1.wav) `85a5b6ba9d3ad4202e317b41bc62d614f3477138`
- [c5_vl2_rr4_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/c5_vl2_rr4_1.wav) `c5475509bef5c88667f6da39be4b46fbab3cfe1c`
- [c5_vl3_rr1_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/c5_vl3_rr1_1.wav) `52c527ba33e791ce25505814cbf01e27b447460f`
- [eb3_vl1_rr1_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/eb3_vl1_rr1_1.wav) `64322271bf3cd96e39007b47a9162b73d700be1f`
- [eb3_vl1_rr2_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/eb3_vl1_rr2_1.wav) `3e67893d65b91e62eda9c217c84d9def53de65cc`
- [eb3_vl1_rr3_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/eb3_vl1_rr3_1.wav) `54ef1644cbac2454914cd2b41a9857a63a39da7e`
- [eb3_vl2_rr1_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/eb3_vl2_rr1_1.wav) `8d09c3117c04fe78295672eb5ce972158be4751d`
- [eb3_vl2_rr2_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/eb3_vl2_rr2_1.wav) `dee7a3024ec40112b1b8aee4f921aa1477927fbf`
- [eb3_vl2_rr3_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/eb3_vl2_rr3_1.wav) `4a4890e3f88f0bc19b22562b85890611b6f8a23c`
- [eb3_vl2_rr4_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/eb3_vl2_rr4_1.wav) `c633a07c7ecb0fd5744f8befbf2d59b54e2f3bed`
- [eb4_vl1_rr1_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/eb4_vl1_rr1_1.wav) `c009402ed07901a9ff2dc36ef770a38dac8343bb`
- [eb4_vl1_rr2_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/eb4_vl1_rr2_1.wav) `6631dd39422cf14b7d9c889490b25198cfa688fa`
- [eb4_vl1_rr3_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/eb4_vl1_rr3_1.wav) `f291ae41ec480a042e291bdfa99fef36263bfc5f`
- [eb4_vl1_rr4_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/eb4_vl1_rr4_1.wav) `5e81dd3f684e8878b930fc5a2c6634bd4fa34d2e`
- [eb4_vl2_rr1_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/eb4_vl2_rr1_1.wav) `24524d17af8c0dd046ea43bc3accfc0713c5c777`
- [eb4_vl2_rr2_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/eb4_vl2_rr2_1.wav) `4bacce860b73abda4e2961ae75d1979f1ad4b6c0`
- [eb4_vl2_rr3_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/eb4_vl2_rr3_1.wav) `4439f61b2ba3b2874a4acb5e7063d67cb426cdeb`
- [eb4_vl2_rr4_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/eb4_vl2_rr4_1.wav) `321ee8920c44eec9858cda15d5d1147709004b54`
- [eb4_vl3_rr1_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/eb4_vl3_rr1_1.wav) `fd361d87716f68b4111121797e799fb1cf0d1602`
- [eb4_vl3_rr3_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/eb4_vl3_rr3_1.wav) `fe31a7e1a90fed8a012d35aeceb7b2b6e3f9e4e7`
- [eb4_vl3_rr4_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/eb4_vl3_rr4_1.wav) `e33d479332892b5ed5edd08bbe175a1dacb006d1`
- [eb5_vl2_rr4_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/eb5_vl2_rr4_1.wav) `cf4dc645fa7742171099d0b90a5efbee2380f7c0`
- [eb5_vl3_rr1_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/eb5_vl3_rr1_1.wav) `502067fa6dd2053da3fdc7e8ce443eccfbc32089`
- [eb5_vl3_rr2_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/eb5_vl3_rr2_1.wav) `4455e5ae536b79db1663995269d93366c0453e4d`
- [eb5_vl3_rr3_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/eb5_vl3_rr3_1.wav) `b0154174682d976b58988c83350d2d0e53b6844b`
- [gb3_vl1_rr1_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/gb3_vl1_rr1_1.wav) `2021989ef75720d7465dc61a55cf6a7d05bea7da`
- [gb3_vl1_rr2_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/gb3_vl1_rr2_1.wav) `fd101b10377565d22c4f4759c6e8cda6af941ea7`
- [gb3_vl1_rr3_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/gb3_vl1_rr3_1.wav) `89b8feb560bf43ea29c60f34163600dcd6c9444f`
- [gb3_vl1_rr4_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/gb3_vl1_rr4_1.wav) `010701dfd1a838e8319ae2a1ea459bbe859564a2`
- [gb3_vl2_rr1_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/gb3_vl2_rr1_1.wav) `bf1100f6fd29932b260f993fb402904a8b6b4676`
- [gb3_vl2_rr2_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/gb3_vl2_rr2_1.wav) `3578405b881a2291578be54174305d14dabacb8f`
- [gb3_vl2_rr3_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/gb3_vl2_rr3_1.wav) `2b7c3934aa8ee57fc6f5d6a2ac0b158dc61c8925`
- [gb3_vl2_rr4_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/gb3_vl2_rr4_1.wav) `ba93f3fceb3c2d08183e25b9b505bb9a0a6c5929`
- [gb4_vl2_rr2_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/gb4_vl2_rr2_1.wav) `67644a28c99716bd097d18acb6467de4692cd2bb`
- [gb4_vl3_rr1_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/gb4_vl3_rr1_1.wav) `e9d6680ad51ac885f73dcfe4386b95205e641448`
- [gb4_vl3_rr2_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/gb4_vl3_rr2_1.wav) `55283883379e29fffb5d4b8a1aa418a3f4476a07`
- [gb5_vl3_rr1_1.wav](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic/gb5_vl3_rr1_1.wav) `f7118229245e39b889ce422127595f12c462c523`

### sfzinstruments/karoryfer.swirly-drums (62 takes)

- [hh_foot_vl3_rr1.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/hat_foot/hh_foot_vl3_rr1.wav) `555fddeb42ad20f4959a20bd98cdf8e3b4951122`
- [hh_foot_vl3_rr2.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/hat_foot/hh_foot_vl3_rr2.wav) `7ae84ba3b1ed36c007912325c7184c9ff3273732`
- [hh_foot_vl3_rr3.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/hat_foot/hh_foot_vl3_rr3.wav) `8d05af0ef9d6ca02af17b92bdf22e73fffecfe7a`
- [hh_foot_vl3_rr4.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/hat_foot/hh_foot_vl3_rr4.wav) `fc64f19aa56adc482e6337de312e829e4493c70a`
- [marching_kick_vl3_rr1_beater.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/marching_kick/marching_kick_vl3_rr1_beater.wav) `ae5620ed9ddeb44edbc79f42620ca8125c52860b`
- [marching_kick_vl3_rr2_beater.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/marching_kick/marching_kick_vl3_rr2_beater.wav) `0ee3da41fc22c7ea6248c2b125f7fe4ce473692a`
- [marching_kick_vl3_rr3_beater.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/marching_kick/marching_kick_vl3_rr3_beater.wav) `3075aee18adb7367462749571166f2f429319b3f`
- [marching_kick_vl3_rr4_beater.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/marching_kick/marching_kick_vl3_rr4_beater.wav) `308d4e35f513ce7884e1aecfa34b051cc5acad0f`
- [marching_kick_vl4_rr1_beater.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/marching_kick/marching_kick_vl4_rr1_beater.wav) `f33f54ab2260ac91f5e4e7d5c5bef528962fbe20`
- [marching_kick_vl4_rr3_beater.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/marching_kick/marching_kick_vl4_rr3_beater.wav) `f30ddf87e7966a26f4613b167a99132589be69ec`
- [marching_kick_vl4_rr4_beater.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/marching_kick/marching_kick_vl4_rr4_beater.wav) `7549b37eb417f2ec47647006c8f843484e7bd50e`
- [marching_kick_vl5_rr2_beater.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/marching_kick/marching_kick_vl5_rr2_beater.wav) `05d9d4cdecbcd10dbf1e3ce260a7d015718c025d`
- [marching_kick_vl5_rr3_beater.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/marching_kick/marching_kick_vl5_rr3_beater.wav) `0aad959d9ccaf52f2bef1259a23c2c88c8491dff`
- [snare_hit_vl2_rr1_top.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_main/snare_hit_vl2_rr1_top.wav) `df2c76f08c62e43360129471f98537431e707d52`
- [snare_hit_vl2_rr2_top.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_main/snare_hit_vl2_rr2_top.wav) `5ed309a69e6167831fe9acd4676e0fdc248c6dd8`
- [snare_hit_vl2_rr3_top.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_main/snare_hit_vl2_rr3_top.wav) `ee1a7064c611703a480aba1d228147e489996950`
- [snare_hit_vl2_rr4_top.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_main/snare_hit_vl2_rr4_top.wav) `b566df47413e7ff0602de07479deab498591f71f`
- [snare_hit_vl3_rr2_top.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_main/snare_hit_vl3_rr2_top.wav) `30264153d32b581dd2eb6b186a75c904f3edb5e5`
- [snare_hit_vl3_rr3_top.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_main/snare_hit_vl3_rr3_top.wav) `f2e302d84da60761ad3652ae1af51ca9967794f2`
- [snare_hit_vl4_rr1_top.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_main/snare_hit_vl4_rr1_top.wav) `eee2c9841ae86b77c3cc031279404faef23eb538`
- [snare_hit_vl4_rr2_top.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_main/snare_hit_vl4_rr2_top.wav) `711befd7b252f4b07254c2123c944bd9f6aec3b8`
- [snare_hit_vl4_rr3_top.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_main/snare_hit_vl4_rr3_top.wav) `d87994312c05303f820f356359bbd2dec26833a8`
- [snare_hit_vl4_rr4_top.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_main/snare_hit_vl4_rr4_top.wav) `55b4a701ad946d2181b6ff2a9dd9788bf7f317ee`
- [snare_hit_vl5_rr1_top.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_main/snare_hit_vl5_rr1_top.wav) `0e462a8db713d4cf8d961cd53cbaed42f69d13a8`
- [snare_hit_vl5_rr2_top.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_main/snare_hit_vl5_rr2_top.wav) `bced93973b84802ed5572fe3c44fc9f97f4cc2fb`
- [snare_hit_vl5_rr3_top.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_main/snare_hit_vl5_rr3_top.wav) `60c22cbae927c4c744e8f7f2fcfe44a1c328ed7c`
- [snare_hit_vl5_rr4_top.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_main/snare_hit_vl5_rr4_top.wav) `0b94c3c636bac3a3507a4421d1565db492ee1215`
- [snare_hit_vl6_rr1_top.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_main/snare_hit_vl6_rr1_top.wav) `79e7c8f7f0b9fddbdea77902601808cedfcc85fc`
- [snare_hit_vl6_rr2_top.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_main/snare_hit_vl6_rr2_top.wav) `8aaedbf76e6912d3bd48dc443818766aba51aefe`
- [snare_hit_vl6_rr4_top.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_main/snare_hit_vl6_rr4_top.wav) `2fa71ca2ed51b2125c9a6c4ed06bc71363d29e1b`
- [snare_hit_vl7_rr1_top.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_main/snare_hit_vl7_rr1_top.wav) `4b9b1d44ae1b89d1c87d274a3e16dd1f309b1c5f`
- [snare_hit_vl7_rr2_top.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_main/snare_hit_vl7_rr2_top.wav) `4b66f8c19d615918e94b9458bb557f573675730c`
- [snare_hit_vl7_rr3_top.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_main/snare_hit_vl7_rr3_top.wav) `3e175ef2a6299f9ad5388814a06499637bb26454`
- [stir_dl1_rr1.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_stir/stir_dl1_rr1.wav) `d4727a0a4dd21209695c8834f432670b286c59f7`
- [stir_dl1_rr2.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_stir/stir_dl1_rr2.wav) `fdb91e1f35f287a629ffdb7e9054070874bdf061`
- [stir_dl1_rr3.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_stir/stir_dl1_rr3.wav) `6744d121f45989ddb530b6d956d854b94f9ac2a2`
- [stir_dl1_rr4.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_stir/stir_dl1_rr4.wav) `328ae561e7713ac80ef273e8da76e2f7c197ae5e`
- [stir_dl2_rr1.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_stir/stir_dl2_rr1.wav) `ac4dcce72abfdfe2f86795f60a2ddce74add3fd9`
- [stir_dl2_rr2.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_stir/stir_dl2_rr2.wav) `41f96154c113a67b85a789294455981a35cdd096`
- [stir_dl2_rr3.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_stir/stir_dl2_rr3.wav) `beb2829d113eb1fc92beb8d96c6b6498de7f5220`
- [stir_dl2_rr4.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_stir/stir_dl2_rr4.wav) `45dd3199fd3cc2726b9a20d57caf322840f8a573`
- [stir_dl3_rr1.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_stir/stir_dl3_rr1.wav) `2526f618937a18cfba3948e3c44fb8b2988f3b06`
- [stir_dl3_rr2.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_stir/stir_dl3_rr2.wav) `9716b7e3946d972dc949f2e58fdd4f5b9bb32bbe`
- [stir_dl3_rr3.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_stir/stir_dl3_rr3.wav) `4fbdb9e3436194a6861d00526c70d03de64fb49a`
- [stir_dl3_rr4.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_stir/stir_dl3_rr4.wav) `5f1a5e22fd7ed7c91f627f206921cdd79c386e6b`
- [stir_dl4_rr1.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_stir/stir_dl4_rr1.wav) `7ceb78666c72507ddc4a987eed78a11b805bc301`
- [stir_dl4_rr2.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_stir/stir_dl4_rr2.wav) `b166255a31a69f4b65684af7f21a16c5e3571f42`
- [stir_dl4_rr3.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_stir/stir_dl4_rr3.wav) `4fd74868a588542836d8644cf7b8cd1e6d02062f`
- [stir_dl4_rr4.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/snare_stir/stir_dl4_rr4.wav) `46d53ba0692cba79ae18221fabd42d1b42713f79`
- [tom_floor_vl1_rr1.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/tom_floor/tom_floor_vl1_rr1.wav) `8eefc153cdd4f38feeea91441fc280149a4624a7`
- [tom_floor_vl1_rr2.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/tom_floor/tom_floor_vl1_rr2.wav) `e4da54b9841e341bfc1e1e470701cf4744977d27`
- [tom_floor_vl1_rr3.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/tom_floor/tom_floor_vl1_rr3.wav) `57b4cc0d72dcb23b4825e1d9ba3f3a0e938058fe`
- [tom_floor_vl1_rr4.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/tom_floor/tom_floor_vl1_rr4.wav) `c4f479a63a6c843edd8c6fef6f9d1d5c5e07abca`
- [tom_floor_vl2_rr1.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/tom_floor/tom_floor_vl2_rr1.wav) `40d43de10cd0b42f266b5fb259d7ead9f6ceb1f9`
- [tom_floor_vl2_rr2.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/tom_floor/tom_floor_vl2_rr2.wav) `7c6fcd5e5b339ff2c830d26afd6093b3754f8e9a`
- [tom_floor_vl2_rr3.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/tom_floor/tom_floor_vl2_rr3.wav) `b49885fbeb2eeb9f6b2451f70bae64715a7a04b1`
- [tom_floor_vl2_rr4.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/tom_floor/tom_floor_vl2_rr4.wav) `29c974039061d86536a82046abcc34be8b0384e3`
- [tom_floor_vl3_rr1.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/tom_floor/tom_floor_vl3_rr1.wav) `200f7ba0c0741bcceaaa1e8bb185eafd6084f793`
- [tom_floor_vl3_rr2.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/tom_floor/tom_floor_vl3_rr2.wav) `817789b684211552338ada2c459fa0be0a99d284`
- [tom_floor_vl3_rr3.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/tom_floor/tom_floor_vl3_rr3.wav) `5d77ba694015a4bb7abdeb5eb1540a85fad44d1f`
- [tom_floor_vl3_rr4.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/tom_floor/tom_floor_vl3_rr4.wav) `d9e522c0ae25894ac91d033b00f4a6c97d6be475`
- [tom_floor_vl4_rr4.wav](https://github.com/sfzinstruments/karoryfer.swirly-drums/blob/c40dafe0011cb2e54c0c220ff0fa308a11fc60f5/Samples/tom_floor/tom_floor_vl4_rr4.wav) `b3e995296dd11bcfe855d48b126a3b1b5eb7250f`

### sgossner/VCSL (16 takes)

- [Hohner-Special20_Normal_C4.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Aerophones/Free%20Aerophones/Harmonica-Hohner-Special20-C/Sustains/Normal/Hohner-Special20_Normal_C4.wav) `fd3b6a0d917520b051e9ea64f5901ed195c27dc3`
- [Hohner-Special20_Normal_E3.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Aerophones/Free%20Aerophones/Harmonica-Hohner-Special20-C/Sustains/Normal/Hohner-Special20_Normal_E3.wav) `eb0384e371acd728ed83c2dc42117fb8442eb511`
- [Hohner-Special20_Normal_E4.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Aerophones/Free%20Aerophones/Harmonica-Hohner-Special20-C/Sustains/Normal/Hohner-Special20_Normal_E4.wav) `05335b90bc989bebedf547854a052748e9679853`
- [Hohner-Special20_Vib_G3.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Aerophones/Free%20Aerophones/Harmonica-Hohner-Special20-C/Sustains/Vib/Hohner-Special20_Vib_G3.wav) `22951c1bd7ecba227fa1dcbf0e5bbd4a3659f827`
- [Hohner-Special20_Vib_G4.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Aerophones/Free%20Aerophones/Harmonica-Hohner-Special20-C/Sustains/Vib/Hohner-Special20_Vib_G4.wav) `9b8091bbcaee35aa4666767ab3ad6470d0171d40`
- [Hohner-Special20-F_Accented_A3.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Aerophones/Free%20Aerophones/Harmonica-Hohner-Special20-F/Sustains/Accented/Hohner-Special20-F_Accented_A3.wav) `52ef808dd8a1dfd94bb78ea5318c4ba00320ed1a`
- [Hohner-Special20-F_Accented_C4.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Aerophones/Free%20Aerophones/Harmonica-Hohner-Special20-F/Sustains/Accented/Hohner-Special20-F_Accented_C4.wav) `f0607d6f0a51225474decf12dd7a534f474b3e2e`
- [Hohner-Special20-F_Accented_F3.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Aerophones/Free%20Aerophones/Harmonica-Hohner-Special20-F/Sustains/Accented/Hohner-Special20-F_Accented_F3.wav) `91c67a3729f667132f8273c1294323d9318431b7`
- [Hohner-Special20-F_Accented_F4.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Aerophones/Free%20Aerophones/Harmonica-Hohner-Special20-F/Sustains/Accented/Hohner-Special20-F_Accented_F4.wav) `75ca920bcd14a37b9e329fb697bba15e34f82770`
- [Hohner-Special20-F_Normal_A3.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Aerophones/Free%20Aerophones/Harmonica-Hohner-Special20-F/Sustains/Normal/Hohner-Special20-F_Normal_A3.wav) `644abde27126ef5a5b3735fe6f950d7e7f3df0cd`
- [Hohner-Special20-F_Normal_C4.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Aerophones/Free%20Aerophones/Harmonica-Hohner-Special20-F/Sustains/Normal/Hohner-Special20-F_Normal_C4.wav) `c64382190b18457858bea47be79995136dee5a84`
- [Hohner-Special20-F_Normal_F3.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Aerophones/Free%20Aerophones/Harmonica-Hohner-Special20-F/Sustains/Normal/Hohner-Special20-F_Normal_F3.wav) `1c895065ff18dd48909b7ff8653d8db54a607535`
- [Hohner-Special20-F_Normal_F4.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Aerophones/Free%20Aerophones/Harmonica-Hohner-Special20-F/Sustains/Normal/Hohner-Special20-F_Normal_F4.wav) `003416cda11b518a0e496b27aa77b0172304003a`
- [Hohner-Special20-F_Vib_A3.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Aerophones/Free%20Aerophones/Harmonica-Hohner-Special20-F/Sustains/Vib/Hohner-Special20-F_Vib_A3.wav) `f09615333748b53efd5f3c60b7e8f522a630e80d`
- [Hohner-Special20-F_Vib_C4.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Aerophones/Free%20Aerophones/Harmonica-Hohner-Special20-F/Sustains/Vib/Hohner-Special20-F_Vib_C4.wav) `7b32ccabafd97e23f22e7064faf5e599bccbaa1f`
- [Hohner-Special20-F_Vib_F3.wav](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/Aerophones/Free%20Aerophones/Harmonica-Hohner-Special20-F/Sustains/Vib/Hohner-Special20-F_Vib_F3.wav) `128a0899826df82f3ec5fffc7f2eb12e98f5d773`

<!-- end of takes -->
