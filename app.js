/**
 * Ultra Trail Tracker
 * Application de suivi d'entraînement Ultra Trail
 * Version 2.0 - Performance Tracking System
 */

// ========================================
// Configuration & État
// ========================================

const APP_CONFIG = {
    storageKey: 'ultraTrailTracker',
    version: '2.0.0'
};

// Programme d'entraînement 19 semaines
const DEFAULT_PROGRAM = {
    weeks: generateFullProgram()
};

// Générer le programme complet de 19 semaines
function generateFullProgram() {
    const weeks = [];
    const qualitySessions = ['VMA', 'Seuil', 'Côtes']; // Alternance

    for (let w = 1; w <= 19; w++) {
        const isDeload = w % 3 === 0; // Semaine 3, 6, 9... = deload
        const isTaper = w >= 17;
        const isSpecific = w >= 12;

        // Calculs progressifs
        const baseZ2Distance = 8 + Math.floor((w - 1) / 2); // +1km toutes les 2 semaines
        const baseLongDistance = 16 + (w - 1) * 2; // +2km par semaine
        const baseDplus = 200 + (w - 1) * 75; // +50-100m par semaine

        // Ajustements deload/taper
        const volumeMultiplier = isDeload ? 0.7 : (isTaper ? (w === 17 ? 0.8 : w === 18 ? 0.6 : 0.4) : 1);

        const z2Distance = Math.round(baseZ2Distance * volumeMultiplier);
        const longDistance = Math.round(Math.min(baseLongDistance, 45) * volumeMultiplier);
        const dplus = Math.round(Math.min(baseDplus, 1500) * volumeMultiplier);

        // Type de séance qualité (alternance)
        const qualityType = qualitySessions[(w - 1) % 3];

        let theme = '';
        if (w <= 4) theme = 'Construction de base';
        else if (w <= 8) theme = 'Développement';
        else if (w <= 12) theme = 'Montée en charge';
        else if (w <= 16) theme = 'Spécificité trail';
        else theme = 'Affûtage';

        if (isDeload) theme += ' (Récup)';

        weeks.push({
            week: w,
            theme: theme,
            isDeload: isDeload,
            isTaper: isTaper,
            workouts: [
                {
                    day: 'Lundi',
                    type: 'Renforcement',
                    title: 'Musculation Haut du corps',
                    description: 'Force: Développé, tractions, rowing. 4x8-10 reps.',
                    plannedDuration: isDeload ? 45 : 60,
                    plannedRPE: isDeload ? 5 : 6,
                    strengthType: 'Upper Heavy',
                    nutrition: 'Glucides modérés'
                },
                {
                    day: 'Mardi',
                    type: 'Endurance',
                    title: 'Footing Z2',
                    description: `${z2Distance}km en zone 2 (endurance fondamentale). Aisance respiratoire.`,
                    plannedDistance: z2Distance,
                    plannedDuration: Math.round(z2Distance * 6.5),
                    plannedRPE: 3,
                    nutrition: 'Glucides modérés'
                },
                {
                    day: 'Mercredi',
                    type: 'Renforcement',
                    title: 'Musculation Trail',
                    description: 'Jambes + gainage: Squats, fentes, step-ups, planche. 4x12 reps.',
                    plannedDuration: isDeload ? 45 : 60,
                    plannedRPE: isDeload ? 5 : 6,
                    strengthType: 'Lower Trail',
                    nutrition: 'Glucides modérés'
                },
                {
                    day: 'Jeudi',
                    type: 'Fractionné',
                    title: qualityType,
                    description: getQualityDescription(qualityType, isDeload),
                    plannedDistance: isDeload ? 5 : 6,
                    plannedDuration: isDeload ? 35 : 45,
                    plannedRPE: isDeload ? 6 : 8,
                    nutrition: 'Glucides élevés'
                },
                {
                    day: 'Vendredi',
                    type: 'Renforcement',
                    title: 'Musculation Volume',
                    description: 'Hypertrophie haut: 3x12-15 reps, tempo contrôlé.',
                    plannedDuration: isDeload ? 40 : 50,
                    plannedRPE: isDeload ? 4 : 5,
                    strengthType: 'Upper Volume',
                    nutrition: 'Glucides modérés'
                },
                {
                    day: 'Samedi',
                    type: 'Repos',
                    title: 'Récupération',
                    description: 'Mobilité, étirements, foam roller. Repos actif.',
                    plannedDuration: 0,
                    plannedRPE: 1,
                    nutrition: 'Glucides faibles'
                },
                {
                    day: 'Dimanche',
                    type: 'Sortie longue',
                    title: 'Trail Long',
                    description: `${longDistance}km avec ${dplus}m D+. Alternance marche/course selon terrain.`,
                    plannedDistance: longDistance,
                    plannedElevation: dplus,
                    plannedDuration: Math.round(longDistance * 7 + dplus / 15),
                    plannedRPE: isDeload ? 4 : 5,
                    nutrition: 'Glucides élevés'
                }
            ]
        });
    }

    return weeks;
}

function getQualityDescription(type, isDeload) {
    const descriptions = {
        'VMA': isDeload
            ? 'Léger: 6x200m à 95% VMA, récup 1min.'
            : '10x400m à 100% VMA, récup 1min. Ou 5x1000m à 95%.',
        'Seuil': isDeload
            ? 'Léger: 2x8min au seuil, récup 3min.'
            : '3x12min au seuil (85-88% FCM), récup 2min.',
        'Côtes': isDeload
            ? 'Léger: 6x30s côte, récup descente.'
            : '10x45s côte forte (8-10%), récup descente. Focus technique montée.'
    };
    return descriptions[type] || descriptions['VMA'];
}

// État de l'application
let appState = {
    currentWeek: 1,
    totalWeeks: 19,
    startDate: null,
    program: DEFAULT_PROGRAM,
    workoutData: {},
    wellnessData: {}, // { "YYYY-MM-DD": { sleep, soreness, motivation, weight, notes } }
    currentWorkout: null
};

// ========================================
// Système de Charge et Fatigue
// ========================================

function calculateSessionLoad(duration, rpe) {
    if (!duration || !rpe) return 0;
    return duration * rpe;
}

function getWeeklyLoad(weekNumber) {
    const week = appState.program.weeks.find(w => w.week === weekNumber);
    if (!week) return { planned: 0, actual: 0, sessions: [] };

    let plannedLoad = 0;
    let actualLoad = 0;
    const sessions = [];

    week.workouts.forEach((workout, index) => {
        const id = generateWorkoutId(weekNumber, index);
        const data = appState.workoutData[id] || {};

        const plannedSessionLoad = calculateSessionLoad(
            workout.plannedDuration || 0,
            workout.plannedRPE || 0
        );
        plannedLoad += plannedSessionLoad;

        if (data.completed) {
            const actualSessionLoad = calculateSessionLoad(
                data.duration || workout.plannedDuration || 0,
                data.rpe || workout.plannedRPE || 0
            );
            actualLoad += actualSessionLoad;

            sessions.push({
                day: workout.day,
                type: workout.type,
                load: actualSessionLoad,
                rpe: data.rpe,
                completed: true
            });
        } else {
            sessions.push({
                day: workout.day,
                type: workout.type,
                load: 0,
                rpe: null,
                completed: false
            });
        }
    });

    return { planned: plannedLoad, actual: actualLoad, sessions };
}

function getLoadTrend() {
    const trends = [];

    for (let w = 1; w <= appState.currentWeek; w++) {
        const load = getWeeklyLoad(w);
        trends.push({
            week: w,
            planned: load.planned,
            actual: load.actual,
            adherence: load.planned > 0 ? Math.round((load.actual / load.planned) * 100) : 0
        });
    }

    return trends;
}

function detectLoadSpike() {
    if (appState.currentWeek < 2) return null;

    const currentLoad = getWeeklyLoad(appState.currentWeek).actual;
    const previousLoad = getWeeklyLoad(appState.currentWeek - 1).actual;

    if (previousLoad === 0) return null;

    const increase = ((currentLoad - previousLoad) / previousLoad) * 100;

    if (increase > 15) {
        return {
            type: 'warning',
            message: `Charge en hausse de ${Math.round(increase)}% vs semaine précédente`,
            recommendation: 'Surveillez votre récupération et ajustez si nécessaire'
        };
    }

    return null;
}

function detectSkippedLongRuns() {
    const skipped = [];

    for (let w = 1; w <= appState.currentWeek; w++) {
        const week = appState.program.weeks.find(wk => wk.week === w);
        if (!week) continue;

        const longRunIndex = week.workouts.findIndex(wo => wo.type === 'Sortie longue');
        if (longRunIndex === -1) continue;

        const id = generateWorkoutId(w, longRunIndex);
        const data = appState.workoutData[id];

        if (!data?.completed) {
            skipped.push({ week: w, workout: week.workouts[longRunIndex] });
        }
    }

    return skipped;
}

function calculateReadinessScore() {
    // Score basé sur: wellness récent, charge, récupération
    let score = 70; // Base

    // Facteur wellness (derniers 3 jours)
    const recentWellness = getRecentWellness(3);
    if (recentWellness.length > 0) {
        const avgSleep = recentWellness.reduce((a, b) => a + (b.sleep || 3), 0) / recentWellness.length;
        const avgSoreness = recentWellness.reduce((a, b) => a + (b.soreness || 3), 0) / recentWellness.length;
        const avgMotivation = recentWellness.reduce((a, b) => a + (b.motivation || 3), 0) / recentWellness.length;

        score += (avgSleep - 3) * 5; // -10 à +10
        score -= (avgSoreness - 3) * 5; // Courbatures hautes = mauvais
        score += (avgMotivation - 3) * 5;
    }

    // Facteur charge
    const loadSpike = detectLoadSpike();
    if (loadSpike) {
        score -= 10;
    }

    // Facteur séances manquées récentes
    const week = appState.program.weeks.find(w => w.week === appState.currentWeek);
    if (week) {
        let skippedCount = 0;
        week.workouts.forEach((workout, index) => {
            if (workout.type === 'Repos') return;
            const id = generateWorkoutId(appState.currentWeek, index);
            if (!appState.workoutData[id]?.completed) {
                skippedCount++;
            }
        });
        if (skippedCount >= 2) {
            score -= 5;
        }
    }

    return Math.max(0, Math.min(100, Math.round(score)));
}

function getOvertrainingRisk() {
    const readiness = calculateReadinessScore();
    const loadSpike = detectLoadSpike();
    const recentWellness = getRecentWellness(7);

    let risk = 'low';
    let indicators = [];

    // Vérifier les indicateurs de surmenage
    if (readiness < 50) {
        risk = 'high';
        indicators.push('Score de préparation faible');
    }

    if (loadSpike) {
        indicators.push(loadSpike.message);
        if (risk === 'low') risk = 'medium';
    }

    // Vérifier la tendance des courbatures
    if (recentWellness.length >= 3) {
        const sorenessAvg = recentWellness.reduce((a, b) => a + (b.soreness || 3), 0) / recentWellness.length;
        if (sorenessAvg >= 4) {
            indicators.push('Courbatures persistantes');
            if (risk === 'low') risk = 'medium';
        }
    }

    // Vérifier la tendance du sommeil
    if (recentWellness.length >= 3) {
        const sleepAvg = recentWellness.reduce((a, b) => a + (b.sleep || 3), 0) / recentWellness.length;
        if (sleepAvg <= 2) {
            indicators.push('Qualité de sommeil dégradée');
            if (risk !== 'high') risk = 'medium';
        }
    }

    return { risk, indicators, readiness };
}

function generateWeeklyInsights() {
    const insights = [];
    const currentWeekLoad = getWeeklyLoad(appState.currentWeek);
    const adherence = currentWeekLoad.planned > 0
        ? Math.round((currentWeekLoad.actual / currentWeekLoad.planned) * 100)
        : 0;

    // Insight charge
    if (adherence >= 90) {
        insights.push({ type: 'success', icon: '✅', text: `Excellente adhérence cette semaine (${adherence}%)` });
    } else if (adherence >= 70) {
        insights.push({ type: 'info', icon: '👍', text: `Bonne progression (${adherence}% du plan)` });
    } else if (adherence > 0) {
        insights.push({ type: 'warning', icon: '⚠️', text: `Adhérence faible (${adherence}%). Besoin d'ajuster?` });
    }

    // Insight sortie longue
    const skippedLongs = detectSkippedLongRuns();
    if (skippedLongs.length > 0) {
        insights.push({
            type: 'warning',
            icon: '🏃',
            text: `${skippedLongs.length} sortie(s) longue(s) manquée(s). Priorité haute!`
        });
    }

    // Insight charge spike
    const spike = detectLoadSpike();
    if (spike) {
        insights.push({ type: 'warning', icon: '📈', text: spike.message });
    }

    // Insight surmenage
    const overtraining = getOvertrainingRisk();
    if (overtraining.risk === 'high') {
        insights.push({
            type: 'danger',
            icon: '🔴',
            text: 'Risque de surmenage élevé. Considérez une semaine allégée.'
        });
    } else if (overtraining.risk === 'medium') {
        insights.push({
            type: 'warning',
            icon: '🟡',
            text: 'Surveillez votre récupération cette semaine.'
        });
    }

    // Insight semaine deload
    const week = appState.program.weeks.find(w => w.week === appState.currentWeek);
    if (week?.isDeload) {
        insights.push({
            type: 'info',
            icon: '😴',
            text: 'Semaine de récupération. Respectez les charges allégées!'
        });
    }

    // Insight spécificité
    if (week && appState.currentWeek >= 12 && appState.currentWeek < 17) {
        insights.push({
            type: 'info',
            icon: '🎯',
            text: 'Phase spécifique: focus sur le terrain trail et le D+'
        });
    }

    // Insight taper
    if (week?.isTaper) {
        insights.push({
            type: 'success',
            icon: '🏁',
            text: 'Phase d\'affûtage. Maintenez l\'intensité, réduisez le volume!'
        });
    }

    return insights;
}

// ========================================
// Wellness Tracking
// ========================================

function getWellnessForDate(dateStr) {
    return appState.wellnessData[dateStr] || null;
}

function saveWellness(dateStr, data) {
    appState.wellnessData[dateStr] = {
        ...appState.wellnessData[dateStr],
        ...data,
        lastModified: new Date().toISOString()
    };
    saveData();
}

function getRecentWellness(days = 7) {
    const wellness = [];
    const today = new Date();

    for (let i = 0; i < days; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        const data = appState.wellnessData[dateStr];
        if (data) {
            wellness.push({ date: dateStr, ...data });
        }
    }

    return wellness;
}

function getTodayDateStr() {
    return new Date().toISOString().split('T')[0];
}

// ========================================
// Utilitaires
// ========================================

function formatDate(date) {
    return new Intl.DateTimeFormat('fr-FR', {
        day: 'numeric',
        month: 'short'
    }).format(date);
}

function getWeekDates(weekNumber) {
    if (!appState.startDate) return '';

    const start = new Date(appState.startDate);
    start.setDate(start.getDate() + (weekNumber - 1) * 7);

    const end = new Date(start);
    end.setDate(end.getDate() + 6);

    return `${formatDate(start)} - ${formatDate(end)}`;
}

function generateWorkoutId(week, dayIndex) {
    return `${week}-${dayIndex}`;
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast show ${type}`;

    setTimeout(() => {
        toast.className = 'toast';
    }, 3000);
}

// ========================================
// Stockage Local
// ========================================

function saveData() {
    const data = {
        version: APP_CONFIG.version,
        currentWeek: appState.currentWeek,
        totalWeeks: appState.totalWeeks,
        startDate: appState.startDate,
        program: appState.program,
        workoutData: appState.workoutData,
        wellnessData: appState.wellnessData,
        lastSaved: new Date().toISOString()
    };

    try {
        localStorage.setItem(APP_CONFIG.storageKey, JSON.stringify(data));
    } catch (e) {
        console.error('Erreur de sauvegarde:', e);
        showToast('Erreur de sauvegarde', 'error');
    }
}

function loadData() {
    try {
        const saved = localStorage.getItem(APP_CONFIG.storageKey);
        if (saved) {
            const data = JSON.parse(saved);
            appState.currentWeek = data.currentWeek || 1;
            appState.totalWeeks = data.totalWeeks || 19;
            appState.startDate = data.startDate || null;
            appState.program = data.program || DEFAULT_PROGRAM;
            appState.workoutData = data.workoutData || {};
            appState.wellnessData = data.wellnessData || {};
            return true;
        }
    } catch (e) {
        console.error('Erreur de chargement:', e);
    }
    return false;
}

function exportData() {
    const data = {
        version: APP_CONFIG.version,
        exportDate: new Date().toISOString(),
        ...appState
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `ultra-trail-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast('Données exportées avec succès', 'success');
}

function importData(file) {
    const reader = new FileReader();

    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);

            if (data.workoutData) {
                appState.currentWeek = data.currentWeek || 1;
                appState.totalWeeks = data.totalWeeks || 19;
                appState.startDate = data.startDate || null;
                appState.program = data.program || DEFAULT_PROGRAM;
                appState.workoutData = data.workoutData || {};
                appState.wellnessData = data.wellnessData || {};

                saveData();
                renderAll();
                showToast('Données importées avec succès', 'success');
            } else {
                throw new Error('Format invalide');
            }
        } catch (err) {
            showToast('Erreur lors de l\'import', 'error');
        }
    };

    reader.readAsText(file);
}

function resetData() {
    if (confirm('Voulez-vous vraiment supprimer toutes vos données ? Cette action est irréversible.')) {
        localStorage.removeItem(APP_CONFIG.storageKey);
        appState = {
            currentWeek: 1,
            totalWeeks: 19,
            startDate: null,
            program: DEFAULT_PROGRAM,
            workoutData: {},
            wellnessData: {},
            currentWorkout: null
        };
        renderAll();
        showToast('Données réinitialisées', 'success');
    }
}

// ========================================
// Calculs de Statistiques
// ========================================

function calculateStats() {
    let totalWorkouts = 0;
    let completedWorkouts = 0;
    let completedWeeks = 0;
    let currentStreak = 0;
    const completedDates = [];

    for (const [id, data] of Object.entries(appState.workoutData)) {
        if (data.completed) {
            completedWorkouts++;
            if (data.completedDate) {
                completedDates.push(new Date(data.completedDate));
            }
        }
    }

    for (const week of appState.program.weeks) {
        for (const workout of week.workouts) {
            if (workout.type !== 'Repos') {
                totalWorkouts++;
            }
        }

        const weekWorkouts = week.workouts.filter(w => w.type !== 'Repos');
        const weekCompleted = weekWorkouts.every((w, i) => {
            const id = generateWorkoutId(week.week, week.workouts.indexOf(w));
            return appState.workoutData[id]?.completed;
        });

        if (weekCompleted && weekWorkouts.length > 0) {
            completedWeeks++;
        }
    }

    if (completedDates.length > 0) {
        completedDates.sort((a, b) => b - a);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        let checkDate = new Date(today);

        for (const date of completedDates) {
            const d = new Date(date);
            d.setHours(0, 0, 0, 0);

            const diffDays = Math.round((checkDate - d) / (1000 * 60 * 60 * 24));

            if (diffDays <= 1) {
                currentStreak++;
                checkDate = d;
            } else {
                break;
            }
        }
    }

    const completionRate = totalWorkouts > 0
        ? Math.round((completedWorkouts / totalWorkouts) * 100)
        : 0;

    return {
        totalWorkouts,
        completedWorkouts,
        completedWeeks,
        currentStreak,
        completionRate
    };
}

function getWeekProgress(weekNumber) {
    const week = appState.program.weeks.find(w => w.week === weekNumber);
    if (!week) return { completed: 0, total: 0, percentage: 0 };

    const workouts = week.workouts.filter(w => w.type !== 'Repos');
    const total = workouts.length;

    let completed = 0;
    for (let i = 0; i < week.workouts.length; i++) {
        if (week.workouts[i].type === 'Repos') continue;
        const id = generateWorkoutId(weekNumber, i);
        if (appState.workoutData[id]?.completed) {
            completed++;
        }
    }

    return {
        completed,
        total,
        percentage: total > 0 ? Math.round((completed / total) * 100) : 0
    };
}

function getGlobalProgress() {
    const stats = calculateStats();
    return stats.completionRate;
}

function getRecentFeelings(limit = 5) {
    const feelings = [];

    for (const [id, data] of Object.entries(appState.workoutData)) {
        if (data.feeling && data.completed) {
            const [week, dayIndex] = id.split('-').map(Number);
            const weekData = appState.program.weeks.find(w => w.week === week);

            if (weekData && weekData.workouts[dayIndex]) {
                feelings.push({
                    id,
                    week,
                    workout: weekData.workouts[dayIndex],
                    feeling: data.feeling,
                    rpe: data.rpe,
                    comments: data.comments,
                    completedDate: data.completedDate
                });
            }
        }
    }

    feelings.sort((a, b) => {
        const dateA = a.completedDate ? new Date(a.completedDate) : new Date(0);
        const dateB = b.completedDate ? new Date(b.completedDate) : new Date(0);
        return dateB - dateA;
    });

    return feelings.slice(0, limit);
}

// ========================================
// Rendu de l'Interface
// ========================================

function renderWeekNav() {
    const weekLabel = document.getElementById('weekLabel');
    const weekDates = document.getElementById('weekDates');
    const prevBtn = document.getElementById('prevWeek');
    const nextBtn = document.getElementById('nextWeek');

    const currentWeekData = appState.program.weeks.find(w => w.week === appState.currentWeek);

    weekLabel.textContent = `Semaine ${appState.currentWeek}`;
    if (currentWeekData?.theme) {
        weekLabel.textContent += ` - ${currentWeekData.theme}`;
    }

    weekDates.textContent = getWeekDates(appState.currentWeek);

    prevBtn.disabled = appState.currentWeek <= 1;
    nextBtn.disabled = appState.currentWeek >= appState.totalWeeks;
}

function renderWeekProgress() {
    const progress = getWeekProgress(appState.currentWeek);
    const progressBar = document.getElementById('weekProgressBar');
    const progressText = document.getElementById('weekProgressText');

    progressBar.style.width = `${progress.percentage}%`;
    progressText.textContent = `${progress.completed}/${progress.total} séances`;
}

function renderWorkouts() {
    const container = document.getElementById('workoutsContainer');
    const week = appState.program.weeks.find(w => w.week === appState.currentWeek);

    if (!week) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📋</div>
                <p class="empty-state-text">Aucun programme pour cette semaine</p>
            </div>
        `;
        return;
    }

    const today = new Date();
    const dayNames = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    const todayName = dayNames[today.getDay()];

    container.innerHTML = week.workouts.map((workout, index) => {
        const id = generateWorkoutId(appState.currentWeek, index);
        const data = appState.workoutData[id] || {};
        const isCompleted = data.completed;
        const isToday = workout.day === todayName;
        const isRest = workout.type === 'Repos';

        const feelingEmoji = {
            1: '😫', 2: '😕', 3: '😐', 4: '🙂', 5: '😄'
        }[data.feeling] || '';

        const rpeDisplay = data.rpe ? `RPE ${data.rpe}` : '';
        const loadDisplay = data.duration && data.rpe
            ? `Load: ${calculateSessionLoad(data.duration, data.rpe)}`
            : '';

        return `
            <div class="workout-card ${isCompleted ? 'completed' : ''} ${isToday ? 'today' : ''} ${isRest ? 'rest-day' : ''}"
                 data-id="${id}"
                 data-week="${appState.currentWeek}"
                 data-index="${index}">
                <div class="workout-checkbox"></div>
                <div class="workout-info">
                    <span class="workout-day">${workout.day}${isToday ? ' (Aujourd\'hui)' : ''}</span>
                    <span class="workout-title">${workout.title}</span>
                    <p class="workout-description">${workout.description}</p>
                    <div class="workout-meta">
                        <span class="workout-tag">${workout.type}</span>
                        ${workout.plannedDistance ? `<span class="workout-tag">${workout.plannedDistance} km</span>` : ''}
                        ${workout.plannedDuration ? `<span class="workout-tag">${workout.plannedDuration} min</span>` : ''}
                        ${workout.plannedElevation ? `<span class="workout-tag">${workout.plannedElevation} D+</span>` : ''}
                        ${workout.plannedRPE && !isRest ? `<span class="workout-tag target">Cible RPE ${workout.plannedRPE}</span>` : ''}
                    </div>
                    ${isCompleted ? `
                        <div class="workout-actual">
                            ${data.distance ? `<span>${data.distance} km</span>` : ''}
                            ${data.duration ? `<span>${data.duration} min</span>` : ''}
                            ${rpeDisplay ? `<span class="rpe-badge">${rpeDisplay}</span>` : ''}
                            ${loadDisplay ? `<span class="load-badge">${loadDisplay}</span>` : ''}
                        </div>
                    ` : ''}
                </div>
                ${feelingEmoji ? `<span class="workout-feeling">${feelingEmoji}</span>` : ''}
            </div>
        `;
    }).join('');

    container.querySelectorAll('.workout-card').forEach(card => {
        card.addEventListener('click', () => openWorkoutModal(card.dataset.id));
    });
}

function renderInsights() {
    const insightsContainer = document.getElementById('insightsContainer');
    if (!insightsContainer) return;

    const insights = generateWeeklyInsights();
    const overtraining = getOvertrainingRisk();

    insightsContainer.innerHTML = `
        <div class="readiness-score">
            <div class="readiness-value ${overtraining.readiness >= 70 ? 'good' : overtraining.readiness >= 50 ? 'medium' : 'low'}">
                ${overtraining.readiness}
            </div>
            <div class="readiness-label">Score de préparation</div>
        </div>
        <div class="insights-list">
            ${insights.map(i => `
                <div class="insight-item ${i.type}">
                    <span class="insight-icon">${i.icon}</span>
                    <span class="insight-text">${i.text}</span>
                </div>
            `).join('')}
        </div>
    `;
}

function renderStats() {
    const stats = calculateStats();
    const weeklyLoad = getWeeklyLoad(appState.currentWeek);
    const overtraining = getOvertrainingRisk();

    document.getElementById('totalWorkouts').textContent = stats.completedWorkouts;
    document.getElementById('totalWeeks').textContent = stats.completedWeeks;
    document.getElementById('currentStreak').textContent = stats.currentStreak;
    document.getElementById('completionRate').textContent = `${stats.completionRate}%`;

    // Charge hebdo
    const weeklyLoadEl = document.getElementById('weeklyLoad');
    if (weeklyLoadEl) {
        weeklyLoadEl.textContent = weeklyLoad.actual;
    }

    const readinessEl = document.getElementById('readinessScore');
    if (readinessEl) {
        readinessEl.textContent = `${overtraining.readiness}%`;
        readinessEl.className = `stat-value ${overtraining.readiness >= 70 ? 'good' : overtraining.readiness >= 50 ? 'medium' : 'low'}`;
    }

    // Graphique des semaines avec charge
    const weekBars = document.getElementById('weekBars');
    const weeksToShow = Math.min(appState.program.weeks.length, 19);
    const maxLoad = Math.max(...Array.from({ length: weeksToShow }, (_, i) => getWeeklyLoad(i + 1).actual), 1);

    weekBars.innerHTML = appState.program.weeks.slice(0, weeksToShow).map(week => {
        const load = getWeeklyLoad(week.week);
        const heightPercentage = maxLoad > 0 ? (load.actual / maxLoad) * 100 : 0;
        const isDeload = week.isDeload;

        return `
            <div class="week-bar ${isDeload ? 'deload' : ''} ${week.week === appState.currentWeek ? 'current' : ''}">
                <div class="week-bar-fill" style="height: ${Math.max(heightPercentage, 5)}%"></div>
                <span class="week-bar-label">S${week.week}</span>
            </div>
        `;
    }).join('');

    // Derniers ressentis avec RPE
    const recentFeelings = getRecentFeelings(5);
    const feelingsContainer = document.getElementById('recentFeelingsList');

    if (recentFeelings.length === 0) {
        feelingsContainer.innerHTML = '<p class="no-data">Aucun ressenti enregistré</p>';
    } else {
        const feelingEmojis = { 1: '😫', 2: '😕', 3: '😐', 4: '🙂', 5: '😄' };

        feelingsContainer.innerHTML = recentFeelings.map(f => `
            <div class="feeling-item">
                <span class="feeling-emoji">${feelingEmojis[f.feeling]}</span>
                <div class="feeling-info">
                    <div class="feeling-workout">${f.workout.title}</div>
                    <div class="feeling-date">S${f.week} - ${f.workout.day} ${f.rpe ? `| RPE ${f.rpe}` : ''}</div>
                    ${f.comments ? `<div class="feeling-comment">"${f.comments}"</div>` : ''}
                </div>
            </div>
        `).join('');
    }

    // Render insights
    renderInsights();
}

function renderWellness() {
    const wellnessForm = document.getElementById('wellnessForm');
    if (!wellnessForm) return;

    const today = getTodayDateStr();
    const data = appState.wellnessData[today] || {};

    // Sleep
    document.querySelectorAll('.wellness-btn[data-type="sleep"]').forEach(btn => {
        btn.classList.toggle('active', parseInt(btn.dataset.value) === data.sleep);
    });

    // Soreness
    document.querySelectorAll('.wellness-btn[data-type="soreness"]').forEach(btn => {
        btn.classList.toggle('active', parseInt(btn.dataset.value) === data.soreness);
    });

    // Motivation
    document.querySelectorAll('.wellness-btn[data-type="motivation"]').forEach(btn => {
        btn.classList.toggle('active', parseInt(btn.dataset.value) === data.motivation);
    });

    // Weight
    const weightInput = document.getElementById('wellnessWeight');
    if (weightInput && data.weight) {
        weightInput.value = data.weight;
    }

    // Notes
    const notesInput = document.getElementById('wellnessNotes');
    if (notesInput && data.notes) {
        notesInput.value = data.notes;
    }
}

function renderSettings() {
    const startDateInput = document.getElementById('startDate');
    const totalWeeksInput = document.getElementById('totalWeeksInput');

    if (appState.startDate) {
        startDateInput.value = appState.startDate;
    }

    totalWeeksInput.value = appState.totalWeeks;
}

function renderGlobalProgress() {
    const globalProgress = document.getElementById('globalProgress');
    globalProgress.textContent = `${getGlobalProgress()}%`;
}

function renderAll() {
    renderWeekNav();
    renderWeekProgress();
    renderWorkouts();
    renderStats();
    renderWellness();
    renderSettings();
    renderGlobalProgress();
}

// ========================================
// Modal de Détail
// ========================================

function openWorkoutModal(workoutId) {
    const [week, dayIndex] = workoutId.split('-').map(Number);
    const weekData = appState.program.weeks.find(w => w.week === week);

    if (!weekData || !weekData.workouts[dayIndex]) return;

    const workout = weekData.workouts[dayIndex];
    const data = appState.workoutData[workoutId] || {};

    appState.currentWorkout = { id: workoutId, week, dayIndex, workout };

    document.getElementById('modalTitle').textContent = `${workout.day} - ${workout.title}`;
    document.getElementById('modalDescription').textContent = workout.description;
    document.getElementById('modalCompleted').checked = data.completed || false;
    document.getElementById('modalComments').value = data.comments || '';
    document.getElementById('modalDistance').value = data.distance || workout.plannedDistance || '';
    document.getElementById('modalDuration').value = data.duration || workout.plannedDuration || '';
    document.getElementById('modalElevation').value = data.elevation || workout.plannedElevation || '';

    // RPE
    const rpeInput = document.getElementById('modalRPE');
    if (rpeInput) {
        rpeInput.value = data.rpe || workout.plannedRPE || '';
    }

    // Sélectionner le ressenti
    document.querySelectorAll('.feeling-btn').forEach(btn => {
        btn.classList.toggle('active', parseInt(btn.dataset.feeling) === data.feeling);
    });

    document.getElementById('workoutModal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeWorkoutModal() {
    document.getElementById('workoutModal').classList.remove('active');
    document.body.style.overflow = '';
    appState.currentWorkout = null;
}

function saveWorkout() {
    if (!appState.currentWorkout) return;

    const id = appState.currentWorkout.id;
    const completed = document.getElementById('modalCompleted').checked;
    const comments = document.getElementById('modalComments').value.trim();
    const distance = parseFloat(document.getElementById('modalDistance').value) || null;
    const duration = parseInt(document.getElementById('modalDuration').value) || null;
    const elevation = parseInt(document.getElementById('modalElevation').value) || null;

    const rpeInput = document.getElementById('modalRPE');
    const rpe = rpeInput ? parseInt(rpeInput.value) || null : null;

    const activeFeeling = document.querySelector('.feeling-btn.active');
    const feeling = activeFeeling ? parseInt(activeFeeling.dataset.feeling) : null;

    appState.workoutData[id] = {
        completed,
        feeling,
        rpe,
        comments,
        distance,
        duration,
        elevation,
        completedDate: completed ? new Date().toISOString() : null,
        lastModified: new Date().toISOString()
    };

    saveData();
    closeWorkoutModal();
    renderAll();

    showToast('Séance enregistrée', 'success');
}

// ========================================
// Navigation
// ========================================

function switchTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
    });

    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.toggle('active', content.id === `${tabName}-tab`);
    });

    if (tabName === 'stats') {
        renderStats();
    } else if (tabName === 'wellness') {
        renderWellness();
    }
}

function navigateWeek(direction) {
    const newWeek = appState.currentWeek + direction;

    if (newWeek >= 1 && newWeek <= appState.totalWeeks) {
        appState.currentWeek = newWeek;
        saveData();
        renderWeekNav();
        renderWeekProgress();
        renderWorkouts();
    }
}

// ========================================
// Initialisation
// ========================================

function initEventListeners() {
    // Navigation des onglets
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Navigation des semaines
    document.getElementById('prevWeek').addEventListener('click', () => navigateWeek(-1));
    document.getElementById('nextWeek').addEventListener('click', () => navigateWeek(1));

    // Gestes de swipe
    let touchStartX = 0;
    const container = document.getElementById('workoutsContainer');

    container.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
    }, { passive: true });

    container.addEventListener('touchend', (e) => {
        const touchEndX = e.changedTouches[0].clientX;
        const diff = touchStartX - touchEndX;

        if (Math.abs(diff) > 50) {
            if (diff > 0) {
                navigateWeek(1);
            } else {
                navigateWeek(-1);
            }
        }
    }, { passive: true });

    // Modal
    document.getElementById('closeModal').addEventListener('click', closeWorkoutModal);
    document.getElementById('saveWorkout').addEventListener('click', saveWorkout);

    document.getElementById('workoutModal').addEventListener('click', (e) => {
        if (e.target.id === 'workoutModal') {
            closeWorkoutModal();
        }
    });

    // Sélection du ressenti
    document.querySelectorAll('.feeling-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.feeling-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // Wellness buttons
    document.querySelectorAll('.wellness-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const type = btn.dataset.type;
            const value = parseInt(btn.dataset.value);

            document.querySelectorAll(`.wellness-btn[data-type="${type}"]`).forEach(b => {
                b.classList.remove('active');
            });
            btn.classList.add('active');

            const today = getTodayDateStr();
            saveWellness(today, { [type]: value });
        });
    });

    // Wellness weight
    const weightInput = document.getElementById('wellnessWeight');
    if (weightInput) {
        weightInput.addEventListener('change', (e) => {
            const value = parseFloat(e.target.value);
            if (value) {
                saveWellness(getTodayDateStr(), { weight: value });
            }
        });
    }

    // Wellness notes
    const notesInput = document.getElementById('wellnessNotes');
    if (notesInput) {
        notesInput.addEventListener('change', (e) => {
            saveWellness(getTodayDateStr(), { notes: e.target.value });
        });
    }

    // Paramètres
    document.getElementById('startDate').addEventListener('change', (e) => {
        appState.startDate = e.target.value;
        saveData();
        renderWeekNav();
    });

    document.getElementById('totalWeeksInput').addEventListener('change', (e) => {
        const value = parseInt(e.target.value);
        if (value >= 1 && value <= 52) {
            appState.totalWeeks = value;
            if (appState.currentWeek > value) {
                appState.currentWeek = value;
            }
            saveData();
            renderAll();
        }
    });

    document.getElementById('exportData').addEventListener('click', exportData);

    document.getElementById('importData').addEventListener('click', () => {
        document.getElementById('importFile').click();
    });

    document.getElementById('importFile').addEventListener('change', (e) => {
        if (e.target.files[0]) {
            importData(e.target.files[0]);
            e.target.value = '';
        }
    });

    document.getElementById('resetData').addEventListener('click', resetData);

    // Raccourcis clavier
    document.addEventListener('keydown', (e) => {
        if (document.getElementById('workoutModal').classList.contains('active')) {
            if (e.key === 'Escape') {
                closeWorkoutModal();
            }
        } else {
            if (e.key === 'ArrowLeft') {
                navigateWeek(-1);
            } else if (e.key === 'ArrowRight') {
                navigateWeek(1);
            }
        }
    });
}

function init() {
    loadData();

    if (!appState.startDate) {
        const today = new Date();
        const dayOfWeek = today.getDay();
        const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
        today.setDate(today.getDate() + diff);
        appState.startDate = today.toISOString().split('T')[0];
        saveData();
    }

    // Régénérer le programme si nécessaire
    if (!appState.program || !appState.program.weeks || appState.program.weeks.length < 19) {
        appState.program = DEFAULT_PROGRAM;
        appState.totalWeeks = 19;
        saveData();
    }

    initEventListeners();
    renderAll();

    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js')
            .then(registration => {
                console.log('Service Worker enregistré:', registration.scope);
            })
            .catch(error => {
                console.log('Erreur Service Worker:', error);
            });
    }
}

document.addEventListener('DOMContentLoaded', init);
