# Algoritm va Hisoblash Formulalari (`algorithm.md`)

## 1. Asosiy Geometrik Hisob-kitoblar
- **Pol Maydoni ($S_{floor}$):** $L \times W$ (m²)
- **Perimetr ($P$):** $2 \times (L + W)$ (m)
- **Umumiy Devor Maydoni ($S_{wall\_gross}$):** $P \times H$ (m²)
- **Eshiklar Maydoni ($S_{doors}$):** $\sum (Count_{door} \times Width_{door} \times Height_{door})$ (m²)
- **Derazalar Maydoni ($S_{windows}$):** $\sum (Count_{window} \times Width_{window} \times Height_{window})$ (m²)
- **Sof Devor Maydoni ($S_{wall\_net}$):** $\max(0, S_{wall\_gross} - S_{doors} - S_{windows})$ (m²)
- **Xona Hajmi ($V$):** $S_{floor} \times H$ (m³)

## 2. Material Sarfi va Zaxira Formulalari
- **Sof Talab ($Q_{base}$):** $S_{net} \times Norm$
- **Zaxira Miqdori ($Q_{waste}$):** $Q_{base} \times (\frac{Waste\%}{100})$
- **Yakuniy Miqdor ($Q_{total}$):** $\lceil Q_{base} + Q_{waste} \rceil$ (yoki yaxlitlangan)
- **Material Qiymati ($C_{item}$):** $Q_{total} \times Price_{unit}$
- **Umumiy Smeta ($C_{grand}$):** $\sum C_{item}$
