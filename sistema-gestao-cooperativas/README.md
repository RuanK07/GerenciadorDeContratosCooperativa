# Sistema de Gestão de Empenhos - Cooperativas

## Descrição

Sistema web para gestão e análise de dados focado no controle de empenhos e contratos de cooperativas. Processa dados de planilhas Excel/CSV e transforma em informações úteis e visualmente claras através de uma interface web moderna e intuitiva.

## Funcionalidades

### 📊 Dashboard Interativo
- **Filtros Dinâmicos**: Por mês, setor e contratoa**: Detalhamento de todos os empenhos com cálculos automáticos
- **Análise de Contratos**: Cards individuais para cada contrato com:
  - Status do contrato (Ativo, Vencido, Vence em Breve, Limite Crítico)
  - Barra de progresso de utilização
  - Informações financeiras completas

### 💰 Cálculos Automáticos
- **Teto Anual**: Teto mensal × 12 meses
- **Orçamento Total**: Teto anual + aditivos contratuais
- **Percentual de Utilização**: Valor empenhado / teto mensal
- **Status Inteligente**: Baseado em vencimento e utilização

### 📤 Exportação
- Exportação dos dados processados em formato Excel
- Inclui todos os cálculos e análises realizadas

## Estrutura da Planilha

O sistema espera uma planilha com as seguintes colunas:

| Coluna | Descrição |
|--------|-----------|
| **MES** | Mês de referência do empenho |
| **SETOR** | Setor da cooperativa responsável |
| **VALOR** | Valor total empenhado |
| **TETO MENSAL** | Valor máximo permitido por mês |
| **SALDO ATUAL** | Saldo remanescente do contrato |
| **VENCIMENTO ATA/CONTRATO** | Data de vencimento do contrato |
| **NUP** | Número Único de Protocolo |
| **CONTRATO** | Identificador do contrato |
| **OBSERVAÇÕES** | Anotações adicionais |
| **ADITIVOS DO CONTRATO** | Valor dos aditivos contratuais |

## Regras de Negócio

### Duração dos Contratos
- Contratos têm duração padrão de 12 meses
- Teto anual = Teto mensal × 12

### Orçamento Total
- Orçamento total utilizável = Teto anual + Aditivos
- Aditivos são valores adicionais que ampliam o orçamento disponível

### Status dos Contratos
- **ATIVO**: Contrato dentro do prazo e utilização normal
- **VENCIDO**: Data de vencimento já passou
- **VENCE EM BREVE**: Vencimento em até 30 dias
- **LIMITE CRÍTICO**: Utilização ≥ 90% do teto mensal

## Como Usar

1. **Acesse o Sistema**: Abra o arquivo `index.html` em um navegador web
2. **Importe os Dados**: 
   - Clique na área de upload ou arraste o arquivo
   - Formatos aceitos: Excel (.xlsx, .xls) ou CSV (.csv)
3. **Analise os Dados**:
   - Visualize o dashboard com resumos e gráficos
   - Use os filtros para análises específicas
   - Examine a tabela detalhada
   - Verifique os cards de análise de contratos
4. **Exporte Resultados**: Use o botão "Exportar" para baixar a análise completa

## Tecnologias Utilizadas

- **HTML5**: Estrutura da página
- **CSS3**: Design responsivo e moderno
- **JavaScript**: Lógica de processamento e interatividade
- **Chart.js**: Gráficos interativos
- **SheetJS**: Processamento de arquivos Excel/CSV

## Características do Design

- **Minimalista**: Interface limpa e focada na informação
- **Responsivo**: Funciona em desktop e dispositivos móveis
- **Moderno**: Gradientes, sombras e animações suaves
- **Acessível**: Cores contrastantes e tipografia legível
- **Intuitivo**: Navegação clara e feedback visual

## Arquivos do Sistema

```
sistema-gestao-cooperativas/
├── index.html          # Página principal
├── styles.css          # Estilos e design
├── script.js           # Lógica JavaScript
├── sample-data.csv     # Dados de exemplo
└── README.md           # Esta documentação
```

## Exemplo de Uso

1. Use o arquivo `sample-data.csv` incluído para testar o sistema
2. O arquivo contém dados de exemplo com diferentes setores e contratos
3. Experimente os filtros e visualizações para entender as funcionalidades

## Suporte

Para dúvidas ou sugestões sobre o sistema, consulte a documentação ou entre em contato com a equipe de desenvolvimento.

---

**Desenvolvido para otimizar a gestão financeira de cooperativas através de análise visual de dados.**

