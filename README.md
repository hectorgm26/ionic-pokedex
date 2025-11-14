# 📱 Pokedex App – Ionic + Angular (Standalone)

Aplicación móvil híbrida desarrollada con Ionic 7, Angular Standalone Components, Capacitor y PokéAPI.
El objetivo del proyecto fue aprender y aplicar conceptos fundamentales de arquitectura, servicios, navegación, UI nativa, estructura modular y consumo de API, de manera clara y práctica.

---

## 🧠 1. Objetivo General del Proyecto

Desarrollar desde cero una aplicación móvil capaz de:

- Consumir una API externa (PokéAPI)
- Renderizar grandes volúmenes de información mediante scroll infinito
- Navegar entre vistas usando Angular Routing (standalone)
- Integrar capacidades nativas mediante Capacitor
- Construir una interfaz móvil con componentes Ionic standalone
- Aplicar buenas prácticas de arquitectura: servicios, modelos, pipes, modularidad

Este proyecto está pensado como un ejemplo real para el aprendizaje de Ionic + Angular moderno, no solo como demo.

---

## 🧩 2. Tecnologías Aplicadas

Las partes más importantes que realmente se aplicaron:

### ✔️ Angular Standalone Components

- Componentes sin módulos (`standalone: true`)
- Importación de Ionic directamente en el decorator `imports: []`
- Routing con `loadComponent()` en vez de módulos

### ✔️ Ionic Framework 7

- Grid Layout (IonGrid, IonRow, IonCol)
- IonInfiniteScroll
- IonInput
- IonImg, IonText, IonButton, IonIcon
- Controladores: LoadingController

### ✔️ Capacitor

- Manejo del botón físico BACK en Android (`App.addListener`)
- Construcción nativa (Android Studio)

### ✔️ Consumo de API

- Servicio centralizado `PokemonService`
- Manejo de paginación de PokéAPI
- Uso de `Promise.all()` para cargar 20 pokémon simultáneamente
- Función para obtener detalle por nombre

### ✔️ Modelos TypeScript

Estructura estricta de datos:
- `IPokemon`
- `IStat`
- Tipos de respuesta de PokéAPI

### ✔️ Pipe personalizada

`get-stat.pipe.ts` para transformar/obtener estadísticas específicas.

---

## 🚀 3. Arquitectura Aplicada

El proyecto usa una arquitectura clara, separada y mantenible:

```
app/
 ├── pages/
 │    ├── list-pokemons/     → Lista + scroll infinito + búsqueda
 │    └── detail-pokemon/    → Vista individual del pokémon
 ├── services/
 │    └── pokemon-service.ts  → Lógica de consumo de API + paginación
 ├── pipes/
 │    └── get-stat.pipe.ts    → Lectura de stats
 ├── models/
 │    ├── pokemon.model.ts    → Tipado de datos
 │    └── stat.model.ts
 └── app.routes.ts            → Routing con standalone components
```

---

## 📜 4. Conceptos Importantes Aplicados (Repaso Técnico)

### 🔹 4.1 Angular Standalone Components

Los componentes Ionic se importan directamente:

```typescript
@Component({
  standalone: true,
  imports: [
    IonButton, IonIcon, IonContent, IonHeader, IonGrid, IonRow...
  ]
})
```

**Beneficios:**
- Eliminación total de módulos
- Carga más rápida
- Arquitectura moderna (Angular >15)

### 🔹 4.2 Routing moderno

Uso de `loadComponent()`:

```typescript
{
  path: 'list-pokemons',
  loadComponent: () =>
    import('./pages/list-pokemons/list-pokemons.page')
      .then(m => m.ListPokemonsPage)
}
```

### 🔹 4.3 Scroll infinito real (Ionic Infinite Scroll)

```typescript
async morePokemon(event?: InfiniteScrollCustomEvent) {
  if (!event) showLoading();

  this.pokemonService.getPokemons()
    .then(pokemons => this.pokemons = [...this.pokemons, ...pokemons])
    .finally(() => event?.target.complete());
}
```

Aplicado como en apps reales: primera carga muestra loading, siguientes cargas lo omiten.

### 🔹 4.4 Carga optimizada con Promise.all

La PokéAPI solo entrega URLs, así que se deben resolver 20 llamadas por lote.

```typescript
const pokemonResponses = await Promise.all(
  urls.map(url => CapacitorHttp.get({url}))
);
```

**Beneficios:**
- Mucho más rápido
- Ideal para scroll infinito
- Manejo limpio de errores

### 🔹 4.5 Búsqueda de Pokémon

Se puede navegar directamente usando Router:

```typescript
const pokemon = await this.pokemonService.getPokemonByName(value);
this.router.navigate(['detail-pokemon', pokemon.id]);
```

Incluye alert nativo de Ionic en caso de no encontrar.

### 🔹 4.6 Interfaz con Ionic Grid

Sistema tipo Bootstrap pero móvil:

```html
<ion-grid>
  <ion-row>
    <ion-col size="6">
      <!-- tarjeta -->
    </ion-col>
  </ion-row>
</ion-grid>
```

### 🔹 4.7 Manejo del botón físico BACK (Android)

Concepto clave de apps móviles reales:

```typescript
App.addListener('backButton', ({ canGoBack }) => {
  if (!canGoBack) App.exitApp();
});
```

### 🔹 4.8 Pipe personalizada

Para extraer estadísticas:

```typescript
@Pipe({ name: 'getStat', standalone: true })
export class GetStatPipe {
  transform(stats: Stat[], statName: string) {
    return stats.find(s => s.stat.name === statName)?.base_stat ?? 0;
  }
}
```

---

## 🖥️ 5. Lógica Completa del Servicio (Central del Proyecto)

```typescript
getPokemons() {
  const offset = this.offset;
  const url = `${this.baseUrl}?offset=${offset}&limit=20`;

  return CapacitorHttp.get({url}).then(async (res) => {
    this.offset += 20;

    const details = await Promise.all(
      res.data.results.map(p => CapacitorHttp.get({url: p.url}))
    );

    return details.map(r => this.mapToPokemon(r.data));
  });
}
```

**Puntos clave aplicados:**
- Paginación manual
- Peticiones paralelas
- Mapeo manual a interfaz `IPokemon`
- Lógica encapsulada (componente no toca la API)

---

## 📱 6. Pantallas de la App

### Listado (list-pokemons)
- Scroll infinito
- Loading solo inicial
- Grid con imágenes
- Navegación al detalle
- Búsqueda por nombre

### Detalle (detail-pokemon)
- Estadísticas
- Tipos
- Habilidades
- Sprite oficial

---

## 📌 7. Comandos utilizados durante el desarrollo

### Servidor de desarrollo
```bash
ionic serve
```

### Sincronización Capacitor
```bash
npx cap sync
```

### Abrir Android Studio
```bash
npx cap open android
```

---

## 🎯 8. Propósito pedagógico

Este proyecto sirve como:

- ✔️ Guía práctica de Ionic + Angular moderno
- ✔️ Ejemplo real de arquitectura limpia
- ✔️ Base para crear otras apps que consuman APIs
- ✔️ Material de estudio personal ("apunte")
- ✔️ Muestra profesional para portafolio

---

## 📜 Licencia

**MIT** — libre para usar y adaptar. Mantén créditos si lo compartes públicamente.
---

**¡Gracias por revisar esta documentación! Si tienes dudas o mejoras, no dudes en contribuir al repositorio.**

**Desarrollado con 💙 para aprender Ionic + Angular Standalone**
