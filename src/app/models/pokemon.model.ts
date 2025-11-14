import IStat from "./stat.model";

export default interface IPokemon {
    id: number;
    name: string;
    type1: string;
    type2?: string;
    sprite: string;
    height: number;
    weight: number;
    abilities: string[];
    hiddenAbility?: string;
    stats: IStat[]; // se obtiene un array porque son varios stats, cada uno con su base_stat y name   
}