document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const teamNameAInput = document.getElementById('team-name-a');
    const teamNameBInput = document.getElementById('team-name-b');
    const participantsTextarea = document.getElementById('participants-textarea');
    
    const btnDivide = document.getElementById('btn-divide');
    const btnReshuffle = document.getElementById('btn-reshuffle');
    const btnCopy = document.getElementById('btn-copy');
    const btnReset = document.getElementById('btn-reset');
    
    const errorMessage = document.getElementById('error-message');
    const resultsSection = document.getElementById('results-section');
    
    const displayTeamNameA = document.getElementById('display-team-name-a');
    const displayTeamNameB = document.getElementById('display-team-name-b');
    const countA = document.getElementById('count-a');
    const countB = document.getElementById('count-b');
    const listA = document.getElementById('list-a');
    const listB = document.getElementById('list-b');

    // State
    let participants = [];
    let teamA = [];
    let teamB = [];

    // Helper: Parse participants from textarea
    const getParticipants = () => {
        const raw = participantsTextarea.value;
        // Split by newline, trim whitespace, ignore empty lines
        return raw.split(/\r?\n/).map(line => line.trim()).filter(line => line !== '');
    };

    // Helper: Fisher-Yates Shuffle
    const shuffle = (array) => {
        const arr = [...array]; // Copy
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    };

    // Helper: Update team names in result view
    const updateTeamNames = () => {
        const nameA = teamNameAInput.value.trim() || '赤チーム';
        const nameB = teamNameBInput.value.trim() || '青チーム';
        
        displayTeamNameA.textContent = nameA;
        displayTeamNameB.textContent = nameB;
        
        // If empty in input, reset to default visual only? 
        // Spec says "Return to default name if empty string".
        // Implementation: We don't change the input value itself back to default immediately while typing, 
        // but when using it/displaying it we fallback.
        // Actually, for "Result copy" it should reflect this fallback too.
    };

    // Main Logic: Divide Teams
    const performDivision = () => {
        errorMessage.textContent = '';
        participants = getParticipants();

        if (participants.length === 0) {
            errorMessage.textContent = '参加者を入力してください';
            return;
        }

        if (participants.length === 1) {
            errorMessage.textContent = '1名のため、片方のチームは空になります';
        }

        // Shuffle
        const shuffled = shuffle(participants);
        
        teamA = [];
        teamB = [];

        // Randomly decide which team gets the extra person if odd
        // If true, start with Team A (Red). If false, start with Team B (Blue).
        const startWithA = Math.random() < 0.5;

        shuffled.forEach((person, index) => {
            // odd/even logic based on startWithA
            // If startWithA: 0->A, 1->B, 2->A...
            // If !startWithA: 0->B, 1->A, 2->B...
            
            const isTeamA = startWithA ? (index % 2 === 0) : (index % 2 !== 0);
            
            if (isTeamA) {
                teamA.push(person);
            } else {
                teamB.push(person);
            }
        });

        renderResults();
        
        // Enable buttons
        btnReshuffle.disabled = false;
        btnCopy.disabled = false;
        resultsSection.classList.remove('hidden');
        
        // Scroll to results on mobile/small screens if needed
        if (window.innerWidth < 600) {
            resultsSection.scrollIntoView({ behavior: 'smooth' });
        }
    };

    // Render Logic
    const renderResults = () => {
        updateTeamNames();
        
        countA.textContent = `(${teamA.length})`;
        countB.textContent = `(${teamB.length})`;
        
        listA.innerHTML = '';
        teamA.forEach(member => {
            const li = document.createElement('li');
            li.textContent = member;
            listA.appendChild(li);
        });

        listB.innerHTML = '';
        teamB.forEach(member => {
            const li = document.createElement('li');
            li.textContent = member;
            listB.appendChild(li);
        });
    };

    // Copy Logic
    const copyToClipboard = async () => {
        const nameA = teamNameAInput.value.trim() || '赤チーム';
        const nameB = teamNameBInput.value.trim() || '青チーム';

        let text = `【${nameA}（${teamA.length}）】\n`;
        text += teamA.join('\n');
        text += `\n\n【${nameB}（${teamB.length}）】\n`;
        text += teamB.join('\n');

        try {
            await navigator.clipboard.writeText(text);
            const originalText = btnCopy.textContent;
            btnCopy.textContent = 'コピー完了！';
            setTimeout(() => {
                btnCopy.textContent = originalText;
            }, 2000);
        } catch (err) {
            console.error('Copy failed', err);
            errorMessage.textContent = 'コピーに失敗しました';
        }
    };

    // Reset Logic
    const resetApp = () => {
        if(confirm('入力内容と結果をリセットしますか？')) {
            participantsTextarea.value = '';
            teamNameAInput.value = '赤チーム';
            teamNameBInput.value = '青チーム';
            
            participants = [];
            teamA = [];
            teamB = [];
            
            errorMessage.textContent = '';
            resultsSection.classList.add('hidden');
            
            btnReshuffle.disabled = true;
            btnCopy.disabled = true;
        }
    };

    // Event Listeners
    btnDivide.addEventListener('click', performDivision);
    btnReshuffle.addEventListener('click', performDivision); // Re-uses division logic which re-shuffles
    btnCopy.addEventListener('click', copyToClipboard);
    btnReset.addEventListener('click', resetApp);
    
    // Live update team names if previously divided
    teamNameAInput.addEventListener('input', () => {
        if (!resultsSection.classList.contains('hidden')) {
            updateTeamNames();
        }
    });
    teamNameBInput.addEventListener('input', () => {
        if (!resultsSection.classList.contains('hidden')) {
            updateTeamNames();
        }
    });
});
