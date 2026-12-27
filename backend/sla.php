<?php

function sla_hours(string $priorite): int
{
    if ($priorite === 'Critique') {
        return 4;
    }
    if ($priorite === 'Haute') {
        return 8;
    }
    return 24;
}

function echeance_iso(array $ticket, ?int $now = null): string
{
    $start = strtotime($ticket['date_creation']);
    return date('c', $start + sla_hours($ticket['priorite']) * 3600);
}

function echeance_sql(array $ticket): string
{
    $start = strtotime($ticket['date_creation']);
    return date('Y-m-d H:i:s', $start + sla_hours($ticket['priorite']) * 3600);
}

function etat_sla(array $ticket, ?int $now = null): string
{
    if (!empty($ticket['sla_fige'])) {
        return $ticket['sla_fige'];
    }

    $now = $now ?? time();
    $echeance = strtotime(echeance_iso($ticket));

    if ($ticket['statut'] === 'Resolu' || $ticket['statut'] === 'Cloture') {
        $resolu = !empty($ticket['date_resolution']) ? strtotime($ticket['date_resolution']) : $now;
        return $resolu <= $echeance ? 'Resolu a temps' : 'Resolu hors delai';
    }

    if ($now > $echeance) {
        return 'En retard';
    }
    if ($echeance - $now <= 3600) {
        return 'A echeance sous 1 h';
    }
    return 'Dans le delai';
}

function cloture_autorisee(string $statut): bool
{
    return $statut === 'Resolu';
}
