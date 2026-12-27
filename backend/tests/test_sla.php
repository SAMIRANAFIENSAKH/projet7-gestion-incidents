<?php

require_once dirname(__DIR__) . '/sla.php';

$ok = 0;
$ko = 0;

function check(string $nom, bool $condition): void
{
    global $ok, $ko;
    if ($condition) {
        $ok++;
        echo "[OK] $nom\n";
        return;
    }
    $ko++;
    echo "[KO] $nom\n";
}

$creation = '2026-12-20 10:00:00';
$now = strtotime('2026-12-20 11:00:00');

check('SLA Critique = 4 h', sla_hours('Critique') === 4);
check('SLA Haute = 8 h', sla_hours('Haute') === 8);
check('SLA Normale = 24 h', sla_hours('Normale') === 24);

$critique = [
    'priorite' => 'Critique',
    'statut' => 'Ouvert',
    'date_creation' => $creation,
    'date_resolution' => null,
    'sla_fige' => null,
];
check(
    'Echeance Critique = creation + 4 h',
    echeance_iso($critique) === date('c', strtotime('2026-12-20 14:00:00'))
);

$haute = $critique;
$haute['priorite'] = 'Haute';
check(
    'Recalcul SLA si priorite change avant resolution',
    echeance_iso($haute) === date('c', strtotime('2026-12-20 18:00:00'))
);

check('Ticket ouvert dans le delai', etat_sla($critique, $now) === 'Dans le delai');

$proche = $critique;
check(
    'Badge a echeance sous 1 h',
    etat_sla($proche, strtotime('2026-12-20 13:30:00')) === 'A echeance sous 1 h'
);

check(
    'Badge en retard',
    etat_sla($critique, strtotime('2026-12-20 15:00:00')) === 'En retard'
);

$resoluTemps = $critique;
$resoluTemps['statut'] = 'Resolu';
$resoluTemps['date_resolution'] = '2026-12-20 13:00:00';
check('Resolu a temps', etat_sla($resoluTemps, strtotime('2026-12-20 16:00:00')) === 'Resolu a temps');

$resoluHors = $resoluTemps;
$resoluHors['date_resolution'] = '2026-12-20 15:00:00';
check('Resolu hors delai', etat_sla($resoluHors, strtotime('2026-12-20 16:00:00')) === 'Resolu hors delai');

$fige = $resoluHors;
$fige['sla_fige'] = 'Resolu hors delai';
$fige['priorite'] = 'Normale';
check('Resultat SLA fige a Resolu', etat_sla($fige, strtotime('2026-12-21 10:00:00')) === 'Resolu hors delai');

check('Cloture refusee si Ouvert', cloture_autorisee('Ouvert') === false);
check('Cloture refusee si En cours', cloture_autorisee('En cours') === false);
check('Cloture autorisee si Resolu', cloture_autorisee('Resolu') === true);

echo "\nResultat : $ok OK, $ko KO\n";
exit($ko === 0 ? 0 : 1);
