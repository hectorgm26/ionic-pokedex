import { Component, inject } from '@angular/core';
import {
  IonContent,
  IonHeader,
  LoadingController,
  IonGrid,
  IonRow,
  IonCol,
  IonImg,
  IonText,
  IonInfiniteScrollContent,
  IonInfiniteScroll,
  InfiniteScrollCustomEvent, IonInput, IonIcon, IonButton } from '@ionic/angular/standalone';
import { PokemonService } from 'src/app/services/pokemon-service';
import IPokemon from 'src/app/models/pokemon.model';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { searchCircleOutline } from 'ionicons/icons';
import { App } from '@capacitor/app';

@Component({
  selector: 'app-list-pokemons',
  templateUrl: './list-pokemons.page.html',
  styleUrls: ['./list-pokemons.page.scss'],
  standalone: true,
  imports: [IonButton, IonIcon, 
    IonInput,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    IonText,
    IonImg,
    IonCol,
    IonRow,
    IonGrid,
    IonContent,
    IonHeader,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
  ],
})
export class ListPokemonsPage {
  private pokemonService: PokemonService = inject(PokemonService);
  private loadingController: LoadingController = inject(LoadingController);
  private router = inject(Router); // Inyectamos el router para navegar a la pagina de detalle

  public pokemons: IPokemon[] = [];

  constructor() {
    addIcons({
      searchCircleOutline,
    });

    // Detectar botón atrás de Android
    App.addListener('backButton', ({ canGoBack }) => {
      if (!canGoBack) {
        App.exitApp(); // Cerrar app si estamos en Home
      }
    });
  }

  ionViewWillEnter() {
    this.morePokemon();
  }

  // Se pone opcional el evento ya que la primera vez que se carga la pagina no habra evento, luego si se quieren mas pokemons si habra evento de scroll infinito
  async morePokemon(event?: InfiniteScrollCustomEvent) {
    let loading: any;

    // Si no hay evento, es la primera carga de pokemons, y por ende se muestra el loading de carga
    if (!event) {
      // El loading se ve mientras se cargan los pokemons
      loading = await this.loadingController.create({
        message: 'Cargando...',
      });
      loading.present();
    }

    // Obtener la promesa de los pokemons
    const promisePokemons = this.pokemonService.getPokemons();

    // Como puede devolver un nulo, hay que validarlo
    if (promisePokemons) {
      // Nos iran llegando Pokemons de 20 en 20
      promisePokemons
        .then((pokemons: IPokemon[]) => {
          console.log(pokemons);

          // Concatenamos los nuevos pokemons a los que ya teniamos en el array
          this.pokemons = this.pokemons.concat(pokemons);
        })
        .catch((error) => {
          console.error('Error al cargar los pokemons:', error);
        })
        .finally(() => {
          // Cuando termine de cargar los pokemons, quitamos el loading
          // Esto independientemente de si se cargo bien o hubo un error
          loading?.dismiss();

          // Si hubo un evento de scroll infinito, se le indica que ya se termino la carga
          event?.target.complete();
        });
    }
  }

  goToDetail(pokemon: IPokemon) {
    // Navegamos a la pagina de detalle del pokemon, pasando su id como parametro
    // Es decir, http://localhost:8100/detail-pokemon/1
    this.router.navigate(['detail-pokemon', pokemon.id]);
  }

  async searchPokemon(event: any) {
    const value = event.target.value?.trim().toLowerCase();

    if (!value) return;

    try {
      const pokemon = await this.pokemonService.getPokemonByName(value);
      this.router.navigate(['detail-pokemon', pokemon.id]);
    } catch (e) {
      const alert = document.createElement('ion-alert');
      alert.header = 'No encontrado';
      alert.message = `No existe un Pokémon llamado "${value}".`;
      alert.buttons = ['OK'];
      document.body.appendChild(alert);
      await alert.present();
    }
  }
}
