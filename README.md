# Seshua Sai Murali Krishnan

I study electronics and communication engineering at Chennai Institute of Technology. I work on embedded systems, computer vision and wireless power transfer for electric vehicles. My IEEE papers appear under **Seshua Sai M**.

[Portfolio](https://seshuasai17.github.io/) · [ORCID 0009-0009-5291-5820](https://orcid.org/0009-0009-5291-5820) · [LinkedIn](https://www.linkedin.com/in/seshuasai) · [CVs](https://seshuasai17.github.io/#resume)

## Selected projects

- [AerialSAR](https://seshuasai17.github.io/#project-aerialsar) — Aerial search and rescue research at Feng Chia University, Taiwan. I worked on detecting and tracking people in aerial footage and estimating their locations.
- [Wireless EV charging](https://seshuasai17.github.io/#project-wireless-ev) — I modelled how coil misalignment affects power transfer and tested a resonant charging prototype.
- [STM32 sensor network](https://seshuasai17.github.io/#skill-work-11) — I configured CAN filters and developed a protocol for the controller to identify sensor nodes and decode readings.

## IEEE ICASST 2026

[IEEE Xplore author profile](https://ieeexplore.ieee.org/author/632771372915159) · [Semantic Scholar](https://www.semanticscholar.org/author/Seshua-Sai-M/2431548270) · [ResearchGate](https://www.researchgate.net/profile/Seshua-Sai-M) · [Scopus](https://www.scopus.com/authid/detail.uri?authorId=60625263500)

| Paper topic | IEEE Xplore | Citation |
| --- | --- | --- |
| Smart-grid energy management | [11484188](https://ieeexplore.ieee.org/document/11484188) | [BibTeX](assets/citations/ieee-11484188.bib) |
| Photonic computing for EV and aerospace networks | [11484247](https://ieeexplore.ieee.org/document/11484247) | [BibTeX](assets/citations/ieee-11484247.bib) |
| Embedded IoT security | [11484519](https://ieeexplore.ieee.org/document/11484519) | [BibTeX](assets/citations/ieee-11484519.bib) |

[Research summaries and DOIs](https://seshuasai17.github.io/#publications)

## Run the portfolio locally

This repository contains the portfolio website, not the project source code. From the repository root, run:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://127.0.0.1:8000/). The offline checks verify site assets, links, CVs and citation previews:

```sh
python3 tests/check.py
node --check assets/js/site.js
```
