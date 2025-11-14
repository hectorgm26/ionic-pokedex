import { CapacitorHttp, HttpResponse } from '@capacitor/core';
import { Injectable } from '@angular/core';
import IPokemon from '../models/pokemon.model';

@Injectable({
  providedIn: 'root',
})
export class PokemonService {
  private readonly URL_BASE = 'https://pokeapi.co/api/v2/pokemon';

  private nextUrl = `${this.URL_BASE}?limit=20&offset=0`; // el offset es para saber desde que pokemon empezar a traer, por ende en los segundos 20 pokemons sera 20 el offset, y en los terceros 20 pokemons sera 40

  getPokemons() {
    // Si la url tiene datos, los pediremos y si no, devolveremos null para no pedir mas datos
    if (this.nextUrl) {
      const options = {
        url: this.nextUrl,
        params: {},
      };

      return CapacitorHttp.get(options).then(async (response: HttpResponse) => {
        console.log(response);

        const pokemons: IPokemon[] = [];

        // con response.data accedemos a todos los datos que nos devuelve la API
        if (response.data) {
          const results = response.data.results;
          this.nextUrl = response.data.next; // si obtuvimos los 20 primeros pokemons, ahora nextUrl sera la url para obtener los siguientes 20 pokemons
          // Cambia el valor dentro de la instancia del servicio, por ende en la siguiente llamada a getPokemons ya tendra el nuevo valor de nextUrl

          const promises: Promise<HttpResponse>[] = []; // array vacio de promesas que tendran las url promesas de cada pokemon

          for (const result of results) {
            const urlPokemon = result.url;

            const optionsPokemon = {
              url: urlPokemon,
              params: {},
            };

            // Se guarda en el array de promesas las peticiones HTTP para obtener los datos de cada pokemon
            promises.push(CapacitorHttp.get(optionsPokemon));
          }

          // el await Promise.all lanza todas las promesas a la vez y espera a que todas se resuelvan, con el fin de optimizar el tiempo de espera
          // Esto ya que tendremos un scroll infinito para quedarse esperando mientras se cargan los datos de los pokemons
          await Promise.all(promises).then((responses: HttpResponse[]) => {
            // Aca obtendremos todos los datos de cada pokemon listos para procesarlos uno por uno
            console.log(responses);

            for (const response of responses) {
              const pokemon = this.processPokemon(response.data);

              // Guardamos el pokemon ya procesado en el array de pokemons
              pokemons.push(pokemon);
            }
          });
        }

        return pokemons;
      });
    }
    return null;
  }

  getPokemon(id: number) {
    const option = {
      url: `${this.URL_BASE}/${id}`,
      params: {},
    };

    return CapacitorHttp.get(option).then((response: HttpResponse) => {
      return this.processPokemon(response.data);
    });
  }

  private processPokemon(pokemonData: any) {
    const pokemon: IPokemon = {
      id: pokemonData.id,
      name: pokemonData.name,
      type1: pokemonData.types[0].type.name,
      sprite: pokemonData.sprites.front_default,
      weight: pokemonData.weight / 10, // la API devuelve el peso en decenas de kg
      height: pokemonData.height / 10, // la API devuelve la altura en decenas de metros
      stats: pokemonData.stats.map((stat: any) => {
        return {
          base_stat: stat.base_stat,
          name: stat.stat.name,
        };
      }),
      abilities: pokemonData.abilities
        .filter((ability: any) => !ability.is_hidden)
        .map((ability: any) => ability.ability.name),
    };

    if (pokemonData.types[1]) {
      pokemon.type2 = pokemonData.types[1].type.name;
    }

    const hiddenAbility = pokemonData.abilities.find(
      (ability: any) => ability.is_hidden
    );

    if (hiddenAbility) {
      pokemon.hiddenAbility = hiddenAbility.ability.name;
    }

    return pokemon;
  }

  getPokemonByName(name: string) {
    const option = {
      url: `${this.URL_BASE}/${name}`,
      params: {},
    };

    return CapacitorHttp.get(option).then((response: HttpResponse) => {
      return this.processPokemon(response.data);
    });
  }
}
