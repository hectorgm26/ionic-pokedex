import { Pipe, PipeTransform } from '@angular/core';
import IPokemon from '../models/pokemon.model';
import IStat from '../models/stat.model';

@Pipe({
  name: 'getStat'
})
export class GetStatPipe implements PipeTransform {

    // Obtener un valor de una estadística específica de un Pokémon de forma comoda
  transform(pokemon: IPokemon, nameStat: string): number {

    const statFound = pokemon.stats.find((stat: IStat) => {
        return stat.name === nameStat;
    });

    if (statFound) {
        return statFound.base_stat;
    }

    return 0;
  }

}
