# Diagramme d'Activité : Processus de Commande & Paiement

Ce document contient le diagramme d'activité UML modélisant le flux de commande sur la plateforme Afrigari, incluant la sélection du produit, la validation, le paiement FedaPay, et la gestion par le vendeur.

Il respecte strictement le formalisme UML avec :
- Nœuds initiaux et finaux
- Nœuds d'objets (états)
- Nœuds de décisions (losanges)
- Nœuds de bifurcation et d'union (barres de synchronisation)

```mermaid
flowchart TD
    %% Style des nœuds spéciaux pour coller aux standards UML du cours
    style initNode fill:#000,stroke:#000,color:#fff
    style finalNodeSuccess fill:#fff,stroke:#000,stroke-width:3px
    style finalNodeFail fill:#fff,stroke:#000,stroke-width:3px
    style forkBar fill:#000,stroke:#000,color:#fff,font-weight:bold
    style joinBar fill:#000,stroke:#000,color:#fff,font-weight:bold

    subgraph Client ["Client (Acheteur)"]
        initNode(("●")) --> actSel("Sélectionner produits & quantité")
        actSel --> objPanier["Panier [rempli]"]
        objPanier --> actValPanier("Valider le panier")
        actValPanier --> decTel{"Téléphone validé ?"}
        
        decTel -- "[Non]" --> actSaisirTel("Saisir & valider téléphone")
        actSaisirTel --> decValTel{"Validation réussie ?"}
        
        decValTel -- "[Non]" --> finalNodeFail((("⊚")))
        decValTel -- "[Oui]" --> actConfCmd("Confirmer la commande")
        decTel -- "[Oui]" --> actConfCmd
        
        actConfCmd --> objCmdAttente["Commande [en attente]"]
        
        objTxInit["Transaction [initiée]"] --> actPay("Effectuer le paiement via FedaPay")
        actPay --> objPayRegle["Paiement [réglé]"]
        
        actRecCmd("Confirmer la réception") --> actAvis("Laisser un avis & commentaire")
    end

    subgraph System ["Système Afrigari & FedaPay"]
        objCmdAttente --> actVerifStock("Vérifier le stock disponible")
        actVerifStock --> decStock{"Stock suffisant ?"}
        
        decStock -- "[Non]" --> actErrStock("Afficher erreur stock")
        actErrStock --> finalNodeFail
        
        decStock -- "[Oui]" --> actBloqStock("Bloquer temporairement le stock")
        actBloqStock --> actRedirPay("Rediriger vers FedaPay")
        actRedirPay --> objTxInit
        
        objPayRegle --> decPay{"Paiement validé ?"}
        decPay -- "[Non / Expiré]" --> actLibStock("Libérer le stock")
        actLibStock --> actAnnulCmd("Annuler la commande")
        actAnnulCmd --> objCmdAnnul["Commande [annulée]"]
        objCmdAnnul --> finalNodeFail
        
        decPay -- "[Oui]" --> forkBar["━━━━ BARRE DE SYNCHRONISATION (FORK) ━━━━"]
        
        forkBar --> actNotifVend("Notifier le vendeur")
        forkBar --> actGenFact("Générer la facture")
        
        actGenFact --> objFacture["Facture [émise]"]
        
        objFacture --> joinBar["━━━━ BARRE DE SYNCHRONISATION (JOIN) ━━━━"]
        objCmdPrete["Commande [prête]"] --> joinBar
        
        actAvis --> actCloture("Clôturer le dossier")
        actCloture --> finalNodeSuccess((("⊚")))
    end

    subgraph Vendeur ["Vendeur"]
        actNotifVend --> actPrepCmd("Préparer la commande")
        actPrepCmd --> objCmdPrete
        
        joinBar --> actExpedCmd("Expédier & livrer la commande")
        actExpedCmd --> objCmdLivree["Commande [livrée]"]
        objCmdLivree --> actRecCmd
    end
```
