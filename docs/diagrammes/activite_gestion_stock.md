# Diagramme d'Activité : Gestion et Conversion des Stocks Vendeur

Ce diagramme d'activité modélise le processus par lequel un Vendeur ajoute ou met à jour son stock, en incluant la conversion intelligente des unités (Sacs, Demi-sacs en Kilogrammes).

Il respecte rigoureusement la syntaxe UML exigée (Nœuds de décision, Objets, Bifurcation/Union, Nœuds Initiaux/Finaux).

```mermaid
flowchart TD
    %% Styles stricts UML
    style initNode fill:#000,stroke:#000,color:#fff
    style finalNodeSuccess fill:#fff,stroke:#000,stroke-width:3px
    style finalNodeFail fill:#fff,stroke:#000,stroke-width:3px
    style forkBar fill:#000,stroke:#000,color:#fff,font-weight:bold
    style joinBar fill:#000,stroke:#000,color:#fff,font-weight:bold

    subgraph Vendeur ["Vendeur"]
        initNode(("●")) --> actSaisir("Saisir l'identifiant du produit & la quantité")
        actSaisir --> actUnite("Sélectionner l'unité (Sac, Demi-sac, Kg)")
        actUnite --> objForm["Formulaire de stock [rempli]"]
        
        actConsulter("Consulter le nouveau solde de stock") --> finalNodeSuccess((("⊚")))
    end

    subgraph System ["Système Afrigari"]
        objForm --> actValider("Vérifier et valider les données")
        actValider --> decValide{"Saisie valide ?"}
        
        decValide -- "[Non]" --> actErr("Afficher erreur de saisie")
        actErr --> finalNodeFail((("⊚")))
        
        decValide -- "[Oui]" --> objFormValide["Formulaire [validé]"]
        
        objFormValide --> actConvert("Identifier l'unité")
        actConvert --> decUnite{"Quelle est l'unité sélectionnée ?"}
        
        decUnite -- "[Sac]" --> actConvSac("Multiplier quantité par 50")
        decUnite -- "[Demi-sac]" --> actConvDemi("Multiplier quantité par 25")
        decUnite -- "[Kg]" --> actConvKg("Conserver la quantité (x1)")
        
        actConvSac --> objStockKg["Stock normalisé [en Kg]"]
        actConvDemi --> objStockKg
        actConvKg --> objStockKg
        
        objStockKg --> forkBar["━━━━ BARRE DE BIFURCATION (FORK) ━━━━"]
        
        %% Le FORK sépare le flot en deux mises à jour système concurrentes
        forkBar --> actMajStock("Mettre à jour la base de données Produit")
        forkBar --> actMajHist("Générer une entrée d'historique de stock")
        
        actMajStock --> objProduit["Produit [mis à jour]"]
        actMajHist --> objHist["Historique [enregistré]"]
        
        %% Le JOIN synchronise la fin de ces deux mises à jour
        objProduit --> joinBar["━━━━ BARRE D'UNION (JOIN) ━━━━"]
        objHist --> joinBar
        
        joinBar --> actNotifSucces("Notifier le succès de l'opération")
        actNotifSucces --> actConsulter
    end
```
