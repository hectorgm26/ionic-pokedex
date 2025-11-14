import { Component, inject, Input } from '@angular/core';
import {
  IonContent,
  LoadingController,
  IonHeader,
  IonFab,
  IonFabButton,
  IonIcon,
  IonImg,
  IonCardHeader,
  IonCardTitle,
  IonCard,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
  IonText,
  IonProgressBar,
} from '@ionic/angular/standalone';
import { PokemonService } from 'src/app/services/pokemon-service';
import IPokemon from 'src/app/models/pokemon.model';
import { addIcons } from 'ionicons';
import { closeOutline, arrowBackOutline } from 'ionicons/icons';
import { Router } from '@angular/router';
import { GetStatPipe } from 'src/app/pipes/get-stat-pipe';

@Component({
  selector: 'app-detail-pokemon',
  templateUrl: './detail-pokemon.page.html',
  styleUrls: ['./detail-pokemon.page.scss'],
  standalone: true,
  imports: [
    IonText,
    IonCol,
    IonRow,
    IonGrid,
    IonCardContent,
    IonCard,
    IonCardTitle,
    IonCardHeader,
    IonImg,
    IonIcon,
    IonFabButton,
    IonFab,
    IonHeader,
    IonContent,
    GetStatPipe,
    IonProgressBar,
  ],
})
export class DetailPokemonPage {
  private pokemonService: PokemonService = inject(PokemonService);
  private loadingController: LoadingController = inject(LoadingController);
  private router = inject(Router);

  @Input()
  id!: number; // el ! indica que la variable siempre va a tener un valor, es decir no puede ser null o undefined

  public pokemon!: IPokemon;
  public pokemonStats: any[] = [
    {
      name: 'PS',
      stat: 'hp',
    },
    {
      name: 'Ataque',
      stat: 'attack',
    },
    {
      name: 'Defensa',
      stat: 'defense',
    },
    {
      name: 'At. esp.',
      stat: 'special-attack',
    },
    {
      name: 'Def. esp.',
      stat: 'special-defense',
    },
    {
      name: 'Velocidad',
      stat: 'speed',
    },
  ];

  constructor() {
    addIcons({
      closeOutline,
      arrowBackOutline,
    });
  }

  async ionViewWillEnter() {
    const loading = await this.loadingController.create({
      message: 'Cargando...',
    });
    loading.present();

    console.log(this.id);

    this.pokemonService
      .getPokemon(this.id)
      .then((pokemon: IPokemon) => {
        this.pokemon = pokemon;
      })
      .catch((error) => {
        this.goBack();
      })
      .finally(() => {
        loading.dismiss();
      });
  }

  goBack() {
    this.router.navigateByUrl('list-pokemons');
  }
}
