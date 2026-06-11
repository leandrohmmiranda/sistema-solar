# Simulador de Sistema Solar Interativo 3D

Um simulador orbital interativo e educativo desenvolvido em HTML5 Canvas, CSS3 e JavaScript. O simulador permite visualizar o movimento dos corpos celestes (Sol, planetas e luas) utilizando dados astronômicos reais, com a opção de alternar entre visualização 2D plana e 3D em perspectiva.

## 🚀 Funcionalidades Principais

- **Visualização 3D e 2D**: Alterne instantaneamente entre a vista ortogonal 2D (topo) e a perspectiva 3D rotacionável.
- **Interação Espacial Completa**:
  - **Rotacionar**: Arraste com o botão esquerdo do mouse (no modo 3D) para girar a câmera em torno do foco.
  - **Mover (Pan)**: Arraste com o botão direito do mouse ou segure **Shift** para navegar livremente pelo espaço.
  - **Zoom**: Utilize a roda do mouse para aproximar ou afastar.
- **Física Orbital Real**: Órbitas elípticas reais calculadas resolvendo a **Equação de Kepler** com excentricidade e inclinação orbital reais.
- **Controle de Tempo (Time Warp)**: Acelere ou pause o tempo para observar os movimentos rápidos de Mercúrio ou as revoluções lentas de planetas externos como Plutão.
- **Modos de Escala**:
  - **Esquemática**: Dimensões exageradas e distâncias logarítmicas para fins didáticos (permite ver todos os planetas na mesma tela).
  - **Realista**: Escala real de tamanhos e distâncias, evidenciando o imenso vazio do espaço sideral.
- **Ordenação de Profundidade (Painter's Algorithm)**: Em 3D, os astros são desenhados de trás para frente, ocultando ou revelando planetas que passam atrás ou na frente do Sol.
- **Grade da Eclíptica**: Exibe uma malha tridimensional no plano $Z = 0$ para melhor percepção tridimensional das órbitas.
- **Inspetor Detalhado**: Clique em qualquer planeta ou lua para abrir um painel lateral contendo dados físicos (massa, diâmetro, temperatura, rotação e curiosidades).

## 🪐 Matemática Aplicada

O simulador resolve a órbita de cada astro usando mecânica kepleriana real:

1. **Equação de Kepler**:
   $$M = E - e \sin E$$
   Onde $M$ é a Anomalia Média (que cresce linearmente com o tempo), $e$ é a excentricidade e $E$ é a Anomalia Excêntrica. O simulador resolve $E$ de forma iterativa via método de Newton-Raphson.

2. **Coordenadas Orbitais**:
   $$x_{orbit} = a (\cos E - e)$$
   $$y_{orbit} = a \sqrt{1 - e^2} \sin E$$
   Onde $a$ é o semi-eixo maior.

3. **Rotação e Projeção 3D**:
   As coordenadas são inclinadas pelo ângulo orbital real ($i$) e projetadas na tela usando transformações tridimensionais (matrizes de rotação *Yaw* e *Pitch*) acopladas com translação de câmera.

## 🛠️ Como Executar

O projeto é 100% estático e não requer instalação de dependências.

### Método 1: Direto no Navegador
Basta abrir o arquivo `index.html` em qualquer navegador web moderno:
```bash
double-click index.html
```

### Método 2: Servidor Local Estático (Recomendado)
Para evitar restrições de segurança de arquivo local em alguns navegadores ao carregar fontes ou assets, você pode usar um servidor HTTP simples:
```bash
# Usando http-server do Node
npx http-server -p 8080
```
Depois abra [http://localhost:8080](http://localhost:8080) em seu navegador.

## 📁 Estrutura de Arquivos

- `index.html`: Estrutura do documento e painéis UI.
- `style.css`: Estilização HSL, temas escuros e painéis glassmorphism.
- `data.js`: Banco de dados astronômicos em português.
- `simulator.js`: Motor gráfico, física orbital e eventos do Canvas.
- `ui.js`: Integração com os controles da interface HTML.
- `.gitignore`: Configurações de exclusão de arquivos Git.
