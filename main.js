document.addEventListener('DOMContentLoaded', () => {
            const canvas = document.getElementById('sudokuCanvas');
            const ctx = canvas.getContext('2d');
            const newGameBtn = document.getElementById('new-game-btn');
            const solveBtn = document.getElementById('solve-btn');
            const resetBtn = document.getElementById('reset-btn');
            const messageElement = document.getElementById('message');
            const winModal = document.getElementById('win-modal');
            const closeModalBtn = document.getElementById('close-modal-btn');
            const confettiContainer = document.getElementById('confetti-container');

            let board = Array(9).fill(0).map(() => Array(9).fill(0));
            let initialBoard = Array(9).fill(0).map(() => Array(9).fill(0));
            let selectedCell = { row: -1, col: -1, isError: false };
            let cellSize;
            let boardSize;

            function resizeCanvas() {
                const containerWidth = canvas.parentElement.clientWidth;
                let size = Math.min(containerWidth * 0.9, window.innerHeight * 0.7);
                size = Math.max(size, 280);
                size = Math.min(size, 500);

                canvas.width = size;
                canvas.height = size;
                boardSize = size;
                cellSize = boardSize / 9;
                drawBoard();
            }

            function drawBoard() {
                ctx.clearRect(0, 0, boardSize, boardSize);

                const baseCellColor1 = '#2a2a2a';
                const baseCellColor2 = '#252525';
                const selectedCellHighlightColor = '#007bff';
                const sameNumberHighlightColor = 'rgba(0, 170, 255, 0.3)';
                const errorHighlightColor = 'rgba(255, 0, 0, 0.3)';

                for (let r = 0; r < 9; r++) {
                    for (let c = 0; c < 9; c++) {
                        ctx.fillStyle = (r + c) % 2 === 0 ? baseCellColor1 : baseCellColor2;
                        ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);

                        if (selectedCell.row !== -1 && selectedCell.col !== -1 && board[selectedCell.row][selectedCell.col] !== 0) {
                            if (board[r][c] === board[selectedCell.row][selectedCell.col]) {
                                ctx.fillStyle = sameNumberHighlightColor;
                                ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);
                            }
                        }
                    }
                }

                if (selectedCell.row !== -1 && selectedCell.col !== -1) {
                    ctx.fillStyle = selectedCellHighlightColor;
                    ctx.fillRect(selectedCell.col * cellSize, selectedCell.row * cellSize, cellSize, cellSize);
                }

                // Gambar highlight error di atas highlight lainnya
                if (selectedCell.row !== -1 && selectedCell.col !== -1 && selectedCell.isError) {
                    ctx.fillStyle = errorHighlightColor;
                    ctx.fillRect(selectedCell.col * cellSize, selectedCell.row * cellSize, cellSize, cellSize);
                }

                ctx.strokeStyle = '#444';
                ctx.lineWidth = 1;
                for (let i = 0; i <= 9; i++) {
                    ctx.beginPath();
                    ctx.moveTo(0, i * cellSize);
                    ctx.lineTo(boardSize, i * cellSize);
                    ctx.stroke();

                    ctx.beginPath();
                    ctx.moveTo(i * cellSize, 0);
                    ctx.lineTo(i * cellSize, boardSize);
                    ctx.stroke();
                }

                ctx.strokeStyle = '#666';
                ctx.lineWidth = 3;
                for (let i = 0; i <= 9; i += 3) {
                    ctx.beginPath();
                    ctx.moveTo(0, i * cellSize);
                    ctx.lineTo(boardSize, i * cellSize);
                    ctx.stroke();

                    ctx.beginPath();
                    ctx.moveTo(i * cellSize, 0);
                    ctx.lineTo(i * cellSize, boardSize);
                    ctx.stroke();
                }

                ctx.font = `${cellSize * 0.6}px 'Orbitron'`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';

                for (let r = 0; r < 9; r++) {
                    for (let c = 0; c < 9; c++) {
                        const value = board[r][c];
                        if (value !== 0) {
                            // Jika sel saat ini adalah sel yang sedang dalam keadaan error, warnai angka dengan warna error
                            if (r === selectedCell.row && c === selectedCell.col && selectedCell.isError) {
                                ctx.fillStyle = '#FF4444'; // Warna merah lebih terang untuk angka error
                            } else if (initialBoard[r][c] !== 0) {
                                ctx.fillStyle = '#fff';
                            } else {
                                ctx.fillStyle = '#eee';
                            }
                            ctx.fillText(value, c * cellSize + cellSize / 2, r * cellSize + cellSize / 2);
                        }
                    }
                }
            }

            function generateSudoku() {
                messageElement.textContent = '';
                board = Array(9).fill(0).map(() => Array(9).fill(0));
                initialBoard = Array(9).fill(0).map(() => Array(9).fill(0));
                selectedCell = { row: -1, col: -1, isError: false };

                fillRandomly(board);
                removeNumbers(board, 40);

                for (let r = 0; r < 9; r++) {
                    for (let c = 0; c < 9; c++) {
                        initialBoard[r][c] = board[r][c];
                    }
                }

                drawBoard();
            }

            function fillRandomly(grid) {
                function solve() {
                    for (let row = 0; row < 9; row++) {
                        for (let col = 0; col < 9; col++) {
                            if (grid[row][col] === 0) {
                                const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
                                for (let num of numbers) {
                                    if (isValid(grid, row, col, num)) {
                                        grid[row][col] = num;
                                        if (solve()) {
                                            return true;
                                        } else {
                                            grid[row][col] = 0;
                                        }
                                    }
                                }
                                return false;
                            }
                        }
                    }
                    return true;
                }
                solve();
            }

            function removeNumbers(grid, count) {
                let removed = 0;
                while (removed < count) {
                    const row = Math.floor(Math.random() * 9);
                    const col = Math.floor(Math.random() * 9);
                    if (grid[row][col] !== 0) {
                        const temp = grid[row][col];
                        grid[row][col] = 0;
                        removed++;
                    }
                }
            }

            function isValid(grid, row, col, num) {
                for (let x = 0; x < 9; x++) {
                    if (grid[row][x] === num && x !== col) {
                        return false;
                    }
                }

                for (let x = 0; x < 9; x++) {
                    if (grid[x][col] === num && x !== row) {
                        return false;
                    }
                }

                const startRow = row - (row % 3);
                const startCol = col - (col % 3);
                for (let i = 0; i < 3; i++) {
                    for (let j = 0; j < 3; j++) {
                        if (grid[i + startRow][j + startCol] === num && (i + startRow !== row || j + startCol !== col)) {
                            return false;
                        }
                    }
                }
                return true;
            }

            function solveSudoku(currentBoard) {
                for (let row = 0; row < 9; row++) {
                    for (let col = 0; col < 9; col++) {
                        if (currentBoard[row][col] === 0) {
                            for (let num = 1; num <= 9; num++) {
                                if (isValid(currentBoard, row, col, num)) {
                                    currentBoard[row][col] = num;
                                    if (solveSudoku(currentBoard)) {
                                        return true;
                                    } else {
                                        currentBoard[row][col] = 0;
                                    }
                                }
                            }
                            return false;
                        }
                    }
                }
                return true;
            }

            canvas.addEventListener('click', (event) => {
                const rect = canvas.getBoundingClientRect();
                const x = event.clientX - rect.left;
                const y = event.clientY - rect.top;

                const col = Math.floor(x / cellSize);
                const row = Math.floor(y / cellSize);

                if (initialBoard[row][col] === 0) {
                    selectedCell = { row, col, isError: false };
                } else {
                    selectedCell = { row: -1, col: -1, isError: false };
                }
                drawBoard();
            });

            document.addEventListener('keydown', (e) => {
                if (selectedCell.row !== -1 && selectedCell.col !== -1 && initialBoard[selectedCell.row][selectedCell.col] === 0) {
                    const value = parseInt(e.key);
                    if (!isNaN(value) && value >= 1 && value <= 9) {
                        const tempBoard = JSON.parse(JSON.stringify(board));
                        tempBoard[selectedCell.row][selectedCell.col] = value;

                        if (isValid(tempBoard, selectedCell.row, selectedCell.col, value)) {
                            board[selectedCell.row][selectedCell.col] = value;
                            selectedCell.isError = false;
                            messageElement.textContent = '';
                            drawBoard();
                            checkWin();
                        } else {
                            selectedCell.isError = true;
                            messageElement.textContent = 'Angka ini tidak valid di sini!';
                            messageElement.style.color = '#ff1744';
                            drawBoard();
                        }
                    } else if (e.key === 'Backspace' || e.key === 'Delete') {
                        board[selectedCell.row][selectedCell.col] = 0;
                        selectedCell.isError = false;
                        drawBoard();
                        messageElement.textContent = '';
                    }
                }
            });

            function showWinModal() {
                winModal.style.display = 'flex';
                createConfetti();
            }

            function hideWinModal() {
                winModal.style.display = 'none';
                confettiContainer.innerHTML = '';
            }

            function createConfetti() {
                confettiContainer.innerHTML = '';
                const colors = ['#f00', '#0f0', '#00f', '#ff0', '#0ff', '#f0f', '#ffa500', '#800080'];
                for (let i = 0; i < 70; i++) {
                    const confetti = document.createElement('div');
                    confetti.className = 'confetti-piece';
                    confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
                    confetti.style.left = `${Math.random() * 100}vw`;
                    confetti.style.animationDelay = `${Math.random() * 2}s`;
                    confetti.style.width = `${Math.random() * 8 + 5}px`;
                    confetti.style.height = `${Math.random() * 8 + 5}px`;
                    confettiContainer.appendChild(confetti);
                }
            }

            function checkWin() {
                for (let r = 0; r < 9; r++) {
                    for (let c = 0; c < 9; c++) {
                        if (board[r][c] === 0) {
                            return false;
                        }
                        if (!isValid(board, r, c, board[r][c])) {
                            messageElement.textContent = 'Ada angka yang salah di papan. Perbaiki!';
                            messageElement.style.color = '#ff1744';
                            return false;
                        }
                    }
                }

                showWinModal();
                messageElement.textContent = '';
                return true;
            }

            solveBtn.addEventListener('click', () => {
                messageElement.textContent = '';
                const boardToSolve = JSON.parse(JSON.stringify(initialBoard));
                if (solveSudoku(boardToSolve)) {
                    board = JSON.parse(JSON.stringify(boardToSolve));
                    selectedCell.isError = false;
                    drawBoard();
                    showWinModal();
                    messageElement.textContent = '';
                } else {
                    messageElement.textContent = 'Tidak dapat menemukan solusi untuk papan ini.';
                    messageElement.style.color = '#ff1744';
                }
            });

            newGameBtn.addEventListener('click', () => {
                hideWinModal();
                generateSudoku();
            });

            resetBtn.addEventListener('click', () => {
                hideWinModal();
                messageElement.textContent = '';
                board = JSON.parse(JSON.stringify(initialBoard));
                selectedCell = { row: -1, col: -1, isError: false };
                drawBoard();
            });

            closeModalBtn.addEventListener('click', hideWinModal);

            window.addEventListener('resize', resizeCanvas);

            resizeCanvas();
            generateSudoku();
        });
