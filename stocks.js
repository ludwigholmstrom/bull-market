/* Bull Market — the stock universe.
 *
 * Popular, well-known tickers grouped by industry. Names only: no prices are
 * shown, because this is a game and we don't want to display made-up numbers
 * that look real. To add an industry, add a SECTORS entry (and an 8x8 icon in
 * sprites.js); to add a stock, add a line to STOCKS.
 */
(function (global) {
  'use strict';

  const SECTORS = [
    { id: 'ai',       label: 'AI',        color: '#b985ff' },
    { id: 'tech',     label: 'TECH',      color: '#53c4ff' },
    { id: 'chips',    label: 'CHIPS',     color: '#6ee7d8' },
    { id: 'energy',   label: 'OIL & GAS', color: '#ff9f43' },
    { id: 'green',    label: 'CLEAN',     color: '#7bed6a' },
    { id: 'biotech',  label: 'BIOTECH',   color: '#ff7ad9' },
    { id: 'pharma',   label: 'PHARMA',    color: '#ff6b81' },
    { id: 'finance',  label: 'FINANCE',   color: '#ffd23f' },
    { id: 'crypto',   label: 'CRYPTO',    color: '#ffb02e' },
    { id: 'auto',     label: 'AUTO & EV', color: '#ff5a5a' },
    { id: 'consumer', label: 'FOOD & BRANDS', color: '#ffc58a' },
    { id: 'retail',   label: 'RETAIL',    color: '#8aa5ff' },
    { id: 'media',    label: 'MEDIA & GAMES', color: '#c78bff' },
    { id: 'defense',  label: 'DEFENSE',   color: '#9fb3c8' },
  ];

  // [ticker, company, sector]
  const STOCKS = [
    ['NVDA', 'NVIDIA', 'ai'], ['PLTR', 'Palantir', 'ai'], ['SMCI', 'Super Micro', 'ai'],

    ['AAPL', 'Apple', 'tech'], ['MSFT', 'Microsoft', 'tech'], ['GOOGL', 'Alphabet', 'tech'],
    ['META', 'Meta', 'tech'], ['AMZN', 'Amazon', 'tech'],

    ['AMD', 'AMD', 'chips'], ['TSM', 'TSMC', 'chips'], ['INTC', 'Intel', 'chips'], ['AVGO', 'Broadcom', 'chips'],

    ['XOM', 'Exxon Mobil', 'energy'], ['CVX', 'Chevron', 'energy'], ['OXY', 'Occidental', 'energy'], ['SLB', 'Schlumberger', 'energy'],

    ['ENPH', 'Enphase', 'green'], ['FSLR', 'First Solar', 'green'], ['NEE', 'NextEra', 'green'], ['PLUG', 'Plug Power', 'green'],

    ['MRNA', 'Moderna', 'biotech'], ['CRSP', 'CRISPR', 'biotech'], ['VRTX', 'Vertex', 'biotech'], ['GILD', 'Gilead', 'biotech'],

    ['LLY', 'Eli Lilly', 'pharma'], ['PFE', 'Pfizer', 'pharma'], ['JNJ', 'Johnson & Johnson', 'pharma'], ['NVO', 'Novo Nordisk', 'pharma'],

    ['JPM', 'JPMorgan', 'finance'], ['GS', 'Goldman Sachs', 'finance'], ['V', 'Visa', 'finance'], ['BAC', 'Bank of America', 'finance'],

    ['COIN', 'Coinbase', 'crypto'], ['MSTR', 'Strategy', 'crypto'], ['MARA', 'Marathon Digital', 'crypto'], ['HOOD', 'Robinhood', 'crypto'],

    ['TSLA', 'Tesla', 'auto'], ['F', 'Ford', 'auto'], ['GM', 'General Motors', 'auto'], ['RIVN', 'Rivian', 'auto'],

    ['KO', 'Coca-Cola', 'consumer'], ['MCD', "McDonald's", 'consumer'], ['NKE', 'Nike', 'consumer'], ['SBUX', 'Starbucks', 'consumer'],

    ['WMT', 'Walmart', 'retail'], ['COST', 'Costco', 'retail'], ['HD', 'Home Depot', 'retail'], ['TGT', 'Target', 'retail'],

    ['NFLX', 'Netflix', 'media'], ['DIS', 'Disney', 'media'], ['TTWO', 'Take-Two', 'media'], ['RBLX', 'Roblox', 'media'],

    ['LMT', 'Lockheed Martin', 'defense'], ['BA', 'Boeing', 'defense'], ['RTX', 'RTX', 'defense'], ['NOC', 'Northrop Grumman', 'defense'],
  ].map(([ticker, name, sector]) => ({ ticker, name, sector }));

  global.Stocks = { SECTORS, STOCKS, MAX_PICKS: 5 };
})(window);
