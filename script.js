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

  if (state.winner) {
    elements.turnBanner.dataset.result = 'win';
    elements.turnAvatar.textContent = state.winner;
    elements.turnLabel.textContent = 'ROUND COMPLETE';
    elements.statusText.textContent = `Player ${state.winner} wins!`;
    elements.newRoundLabel.textContent = 'Play again';
  } else if (state.isDraw) {
    elements.turnBanner.dataset.result = 'draw';
    elements.turnAvatar.textContent = '＝';
    elements.turnLabel.textContent = 'ROUND COMPLETE';
    elements.statusText.textContent = "It's a draw!";
    elements.newRoundLabel.textContent = 'Play again';
  } else {
    elements.turnAvatar.textContent = state.currentPlayer;
    elements.turnLabel.textContent = `PLAYER ${state.currentPlayer}`;
    elements.statusText.textContent = "It's your turn";
    elements.newRoundLabel.textContent = 'New round';
  }

  const nextPlayer = state.currentPlayer === 'X' ? 'O' : 'X';
  elements.nextPlayer.textContent = nextPlayer;
  elements.turnNext.setAttribute('aria-label', `Player ${nextPlayer} is next`);
  elements.roundLabel.textContent = `ROUND ${String(state.roundNumber).padStart(2, '0')}`;
}

function renderScores() {
  const completedRounds = state.scores.X + state.scores.O + state.scores.draws;
  elements.scoreX.textContent = String(state.scores.X);
  elements.scoreO.textContent = String(state.scores.O);
  elements.scoreDraws.textContent = String(state.scores.draws);
  elements.roundsPlayed.textContent = String(completedRounds);
}

function render() {
  renderBoard();
  renderStatus();
  renderScores();
}

function finishRound() {
  const winningCombination = findWinningCombination();

  if (winningCombination) {
    state.winner = state.currentPlayer;
    state.winningCombination = winningCombination;
    state.isPlaying = false;
    state.scores[state.currentPlayer] += 1;
    announce(`Player ${state.winner} wins the round.`);
    return;
  }

  if (state.board.every((cell) => cell !== null)) {
    state.isDraw = true;
    state.isPlaying = false;
    state.scores.draws += 1;
    announce("The round ended in a draw.");
    return;
  }

  state.currentPlayer = state.currentPlayer === 'X' ? 'O' : 'X';
  announce(`Player ${state.currentPlayer}'s turn.`);
}

function handleCellClick(event) {
  const cell = event.currentTarget;
  const cellIndex = Number(cell.dataset.cell);

  if (!Number.isInteger(cellIndex) || cellIndex < 0 || cellIndex > 8) return;
  if (!state.isPlaying || state.board[cellIndex] !== null) return;

  state.board[cellIndex] = state.currentPlayer;
  finishRound();
  render();
}

function startNewRound() {
  state.board = Array(9).fill(null);
  state.currentPlayer = 'X';
  state.winner = null;
  state.winningCombination = null;
  state.isDraw = false;
  state.isPlaying = true;
  state.roundNumber += 1;
  render();
  announce(`Round ${state.roundNumber} started. Player X goes first.`);
}

function resetScores() {
  state.scores = { X: 0, O: 0, draws: 0 };
  state.board = Array(9).fill(null);
  state.currentPlayer = 'X';
  state.winner = null;
  state.winningCombination = null;
  state.isDraw = false;
  state.isPlaying = true;
  state.roundNumber = 1;
  render();
  announce('Scores reset. A new game has started. Player X goes first.');
}

function handleBoardKeydown(event) {
  const arrowKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
  if (!arrowKeys.includes(event.key)) return;

  const activeCell = event.target.closest('[data-cell]');
  if (!activeCell) return;

  event.preventDefault();
  const currentIndex = Number(activeCell.dataset.cell);
  const row = Math.floor(currentIndex / 3);
  const column = currentIndex % 3;
  let nextRow = row;
  let nextColumn = column;

  if (event.key === 'ArrowUp') nextRow = (row + 2) % 3;
  if (event.key === 'ArrowDown') nextRow = (row + 1) % 3;
  if (event.key === 'ArrowLeft') nextColumn = (column + 2) % 3;
  if (event.key === 'ArrowRight') nextColumn = (column + 1) % 3;

  const nextIndex = nextRow * 3 + nextColumn;
  elements.cells[nextIndex].focus();
}

function initializeGame() {
  elements.cells.forEach((cell) => cell.addEventListener('click', handleCellClick));
  elements.board.addEventListener('keydown', handleBoardKeydown);
  elements.newRoundButton.addEventListener('click', startNewRound);
  elements.resetScoresButton.addEventListener('click', resetScores);
  render();
}

initializeGame();