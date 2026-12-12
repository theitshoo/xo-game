'use strict';

const WINNING_COMBINATIONS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const elements = {
  board: document.querySelector('#game-board'),
  cells: [...document.querySelectorAll('[data-cell]')],
  turnBanner: document.querySelector('#turn-banner'),
  turnAvatar: document.querySelector('#turn-avatar'),
  turnLabel: document.querySelector('#turn-label'),
  statusText: document.querySelector('#status-text'),
  turnNext: document.querySelector('#turn-next'),
  nextPlayer: document.querySelector('#next-player'),
  roundLabel: document.querySelector('#round-label'),
  newRoundButton: document.querySelector('#new-round-button'),
  newRoundLabel: document.querySelector('#new-round-label'),
  resetScoresButton: document.querySelector('#reset-scores-button'),
  scoreX: document.querySelector('#score-x'),
  scoreO: document.querySelector('#score-o'),
  scoreDraws: document.querySelector('#score-draws'),
  roundsPlayed: document.querySelector('#rounds-played'),
  announcer: document.querySelector('#sr-announcer'),
};

const state = {
  board: Array(9).fill(null),
  currentPlayer: 'X',
  winner: null,
  winningCombination: null,
  isDraw: false,
  isPlaying: true,
  roundNumber: 1,
  scores: {
    X: 0,
    O: 0,
    draws: 0,
  },
};

function findWinningCombination() {
  return WINNING_COMBINATIONS.find(([first, second, third]) => {
    const mark = state.board[first];
    return mark && mark === state.board[second] && mark === state.board[third];
  }) ?? null;
}

function announce(message) {
  elements.announcer.textContent = '';
  window.requestAnimationFrame(() => {
    elements.announcer.textContent = message;
  });
}
function renderBoard() {
  elements.cells.forEach((cell, index) => {
    const mark = state.board[index];
    const row = Math.floor(index / 3) + 1;
    const column = (index % 3) + 1;

    cell.textContent = mark ?? '';
    cell.classList.toggle('cell--x', mark === 'X');
    cell.classList.toggle('cell--o', mark === 'O');
    cell.classList.toggle('is-winning', state.winningCombination?.includes(index) ?? false);
    cell.disabled = !state.isPlaying;
    cell.setAttribute('aria-disabled', String(Boolean(mark) || !state.isPlaying));

    const cellDescription = mark ? `, ${mark}` : ', empty';
    const winningDescription = state.winningCombination?.includes(index) ? ', part of the winning line' : '';
    cell.setAttribute('aria-label', `Row ${row}, column ${column}${cellDescription}${winningDescription}`);
  });
}

function renderStatus() {
  elements.turnBanner.dataset.player = state.currentPlayer;
  delete elements.turnBanner.dataset.result;
  elements.turnNext.hidden = !state.isPlaying;

  